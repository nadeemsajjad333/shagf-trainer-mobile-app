import { LinearGradient } from "expo-linear-gradient";
import React, { useContext, useEffect, useRef, useState } from "react";
import tailwind from "twrnc";
import {
  View,
  TextInput,
  StyleSheet,
  Text,
  Alert,
  Image,
  SafeAreaView,
  Pressable,
  Keyboard,
  Platform,
} from "react-native";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { API_BASE_URL } from "../env.json";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MainButton, MyHeader } from "../components/Button";
import { LanguageContext } from "../context/LanguageContext";
import { RoleContext } from "../context/RoleContext";

const SignupVerify = ({ route }) => {
  const { details } = route.params;
  const { language, translations } = useContext(LanguageContext);
  const [expoPushToken, setExpoPushToken] = useState("");

  const { role } = useContext(RoleContext);

  const [focusedInput, setfocusedInput] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  const OTP_DURATION = 59; // seconds
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [showTimer, setShowTimer] = useState(true);
  const [remainingTime, setRemainingTime] = useState(OTP_DURATION);

  const inputs = useRef([]);
  const nav = useNavigation();
  let intervalRef = useRef(null);

  useEffect(() => {
    const checkLogin = async () => {
      const storedToken = await AsyncStorage.getItem("token");
      const expoPushToken = await AsyncStorage.getItem("expoPushToken");
      // console.log('ExpoPushToken........ddddddd', expoPushToken);

      setExpoPushToken(expoPushToken);
      if (storedToken) {
        nav.replace("HomeScreen");
      }
    };

    checkLogin();
  }, []);

  const handleChange = (text, index) => {
    const digits = (text || "").replace(/\D/g, "");

    // SMS autofill / paste delivers the whole code into one box → spread it across all boxes.
    if (digits.length > 1) {
      const spread = ["", "", "", ""];
      digits
        .slice(0, 4)
        .split("")
        .forEach((d, i) => {
          spread[i] = d;
        });
      setOtp(spread);
      Keyboard.dismiss();
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = digits;
    setOtp(newOtp);

    // Auto move to next input
    if (digits && index < 3) {
      inputs.current[index + 1]?.focus();
    }
  };

  useEffect(() => {
    if (otp.every((val) => val.length === 1)) {
      Keyboard.dismiss();
      VerifyOtp(); // 👈 CALL VERIFY FUNCTION
    }
  }, [otp]);

  useEffect(() => {
    if (showTimer) {
      intervalRef.current = setInterval(() => {
        setRemainingTime((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setShowTimer(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(intervalRef.current);
  }, [showTimer]);

  const resendOtp = async () => {
    try {
      const endpoint =
        role === "teacher"
          ? "teacher/register-teacher-resend"
          : "service-provider/register-trainer-resend";
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mobileno: details.mobile,
          country_code_id: details.code,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        console.error("Failed to update token on server:", response.status);
      }
    } catch (error) {
      console.error("Failed to update the token on the server:", error);
    }
  };

  const pressTime = () => {
    if (remainingTime < 2) {
      setRemainingTime(OTP_DURATION);
      setShowTimer(true);
      resendOtp();
    } else {
      console.log("lgged222 ");
    }
  };

  // Expo Token Update function
  const updateTokenOnServer = async (AuthToken) => {
    if (!expoPushToken) return;

    try {
      const endpoint =
        role === "teacher"
          ? "teacher/update-expo-token-teacher"
          : "service-provider/update-expo-token";
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${AuthToken}`,
        },
        body: JSON.stringify({ token: expoPushToken, device: Platform.OS }),
      });

      if (!response.ok) {
        console.error("Failed to update token on server:", response.status);
      }
    } catch (error) {
      console.error("Failed to update the token on the server:", error);
    }
  };

  const VerifyOtp = async () => {
    const code = otp.join("");
    if (code.length === 4) {
      const fields = {
        otp_sms: code,
        country_code_id: details.code,
        mobileno: details.mobile,
      };

      try {
        setLoading(true);
        const endpoint =
          details.type == "login"
            ? role === "teacher"
              ? "teacher/verify-otp-teacher"
              : "service-provider/verify-otp"
            : role === "teacher"
              ? "teacher/register-teacher-1"
              : "service-provider/register-trainer-1";

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(fields),
        });

        const data = await response.json();
        setLoading(false);

        const { token, data: userData } = data;

        console.log("here is the userdata", userData, token);

        if (data.status == "notok") {
          return Alert.alert("Alert", data.message);
        }
        if (data.status == "ok") {
          if (details.type == "login") {
            if (
              data.data.status == "active" ||
              data.data.status == "accepted-for-demo"
            ) {
              const profile =
                role === "teacher"
                  ? userData.teacher
                  : userData.service_provider_profile;

              await AsyncStorage.multiSet([
                ["token", token],
                ["name", profile?.name ?? ""],
                ["photo", profile?.photo ?? ""],
                ["code", JSON.stringify(userData.id)],
                ["nameAr", profile?.name_ar ?? ""],
                ["type", profile?.type || ""],
                ["status", userData?.status ?? profile?.status],
                ["role", role],
              ]);
              await updateTokenOnServer(token);

              nav.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: "HomeScreen" }],
                }),
              );
            } else {
              // unverified
              // if (data.data?.registration_step == 1) {
              //   nav.replace("SignupVerify", {
              //     details: { code: "3", mobile: mobileno },
              //   });
              // } else

              await AsyncStorage.setItem(
                "register_step",
                data.data?.registration_step,
              );
              await AsyncStorage.setItem("token", token);
              if (data.data?.registration_step == 2) {
                nav.replace("SignupDocuments");
              } else if (data.data?.registration_step == 3) {
                nav.replace("SignupGoals");
              }
            }
          } else if (details.type == "signup") {
            await AsyncStorage.setItem(
              "register_step",
              data.data?.registration_step?.toString(),
            );
            await AsyncStorage.setItem("token", data?.token);
            nav.replace("SignupDocuments");
          }

          // await AsyncStorage.setItem('token', token)
        }
      } catch (error) {
        setLoading(false);
        console.log("error otp ; ", error);
        Alert.alert("Error", "Something went wrong");
      }
    }
  };

  useEffect(() => {
    const showkeyboard = Keyboard.addListener("keyboardDidShow", () => {
      setKeyboardVisible(true);
    });

    const hidekeyboard = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardVisible(false);
    });

    return () => {
      showkeyboard.remove();
      hidekeyboard.remove();
    };
  }, []);

  return (
    <LinearGradient
      colors={["#114567", "#001A3D"]}
      style={[tailwind`flex-1`, styles.gradient]}
    >
      <SafeAreaView
        style={tailwind`flex-1 mt-3`}
        edges={["left", "right", "bottom", "top"]}
      >
        <View style={styles.container}>
          <MyHeader
            back
            txt={
              translations[language]?.page62.translations.titl2 ?? "Verify OTP"
            }
          />
          <View style={styles.imgContainer}>
            <Image
              source={require("../assets/icons/need_help_banner.png")}
              style={styles.imagePreview}
            />
          </View>

          <Text style={styles.title}>
            {translations[language]?.page62.translations.button0 ??
              "Verification"}
          </Text>
          <View style={styles.inputContainer}>
            {otp.map((value, index) => (
              <TextInput
                key={index}
                style={[
                  styles.input,
                  { borderColor: focusedInput == index ? "#0E6AAD" : "#999" },
                ]}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                autoComplete="sms-otp"
                importantForAutofill="yes"
                maxLength={index === 0 ? 6 : 1}
                value={value}
                onFocus={() => setfocusedInput(index)}
                onChangeText={(text) => handleChange(text, index)}
                ref={(ref) => (inputs.current[index] = ref)}
                returnKeyType="next"
              />
            ))}
          </View>
          <Pressable onPress={pressTime}>
            <Text style={tailwind`text-white text-left mb-5 mt--4 '}`}>
              {translations[language]?.page62.translations.otp ??
                "Didn't Receive OTP? request again"}
              {remainingTime}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
      {!isKeyboardVisible && (
        <MainButton
          loading={loading}
          txt={
            translations[language]?.page62?.translations?.verify_btn ?? "Verify"
          }
          onPress={VerifyOtp}
          //  onPress={()=>nav.navigate('SignupDocuments')}
        />
      )}
    </LinearGradient>
  );
};

export default SignupVerify;

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    paddingHorizontal: 20,
    marginTop: 40,
  },
  title: {
    fontSize: 16,
    marginBottom: 20,
    fontWeight: "500",
    color: "#ffffff",
  },
  imgContainer: {
    justifyContent: "center",
    display: "flex",
    alignItems: "center",
    // borderWidth:2,
    height: 150,
    borderRadius: 15,
    marginTop: 20,
    marginBottom: 100,
  },
  imagePreview: {
    width: "80%",
    height: "100%",
    marginTop: 50,

    // marginBottom: 190,
  },
  inputContainer: {
    flexDirection: "row",
    marginBottom: 30,
    gap: 15,
    // justifyContent:'center',
    color: "#ffffff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 8,
    padding: 8,
    fontSize: 18,
    width: 60,
    color: "#ffffff",
    textAlign: "center",
  },
});
