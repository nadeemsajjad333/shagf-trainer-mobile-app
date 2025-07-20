import React, { useContext, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import LoginLogoContainer from "../components/LoginLogoContainer";
import tailwind, { style } from "twrnc";
import { LinearGradient } from "expo-linear-gradient";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LanguageContext } from "../context/LanguageContext";
import { API_BASE_URL } from "../env.json";
import { MainButton } from "../components/Button";

const LoginScreen = () => {
  const navigation = useNavigation();

  const [mobileno, setMobileno] = useState("");
  const [password, setPassword] = useState("");
  const [expoPushToken, setExpoPushToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const scrollViewRef = useRef(null);
  const login_Type = "otp";
  const { language, translations } = useContext(LanguageContext);

  // const loginType = language[selectedLanguage?.code ?? 'en']?.page43?.translations?.tr_login ?? 'otp';
  // const login_Type = translations[language]?.page31?.translations.login_Type;

  // console.log('abrar1 : ',login_Type);
  
  
  useEffect(() => {
    const checkLogin = async () => {
      const storedToken = await AsyncStorage.getItem("token");
      const expoPushToken = await AsyncStorage.getItem("expoPushToken");
      // console.log('ExpoPushToken........ddddddd', expoPushToken);

      setExpoPushToken(expoPushToken);
      if (storedToken) {
        navigation.navigate("HomeScreen");
      }
    };

    checkLogin();
  }, []);

  const handleLogin = async () => {

    if (login_Type == "pass") {
      if (!mobileno || !password) {
        Alert.alert(
          translations[language]?.page31?.translations?.alert3 || "Error",
          translations[language]?.page31?.translations?.alert44 ||
            "Please enter both phone number and password",
          [
            {
              text:
                translations[language]?.page31?.translations?.alert1 || "Ok",
            },
          ]
        );
        return;
      }
    }
    if(login_Type == "otp" && !mobileno){
       Alert.alert(
        translations[language]?.page31?.translations?.alert3 || "Error",
        translations[language]?.page31?.translations?.alert44 ||
          "Please enter both phone number and password",
        [
          {
            text:
              translations[language]?.page31?.translations?.alert1 || "Ok",
          },
        ]
      );
      return;
    }

    setLoading(true);
    const a = { mobileno, password, language, country_code_id: 3 };
    const b = { mobileno, language, country_code_id: 3 };

    try {
      const response = await fetch(`${API_BASE_URL}service-provider/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(login_Type == "pass" ? a : b),
      });

      const data = await response.json();


      if(login_Type=="otp"){
          return navigation.navigate('SignupVerify',{details: {code:'3',mobile:mobileno,type:'login'}});
      }

      if (data.data?.registration_step == 4) {
        Alert.alert(
          translations[language]?.page31?.translations?.alert333 || "In Review",
          translations[language]?.page31?.translations?.alert444 ||
            "Please wait, your account is currently under review",
          [
            {
              text:
                translations[language]?.page31?.translations?.alert1 || "Ok",
            },
          ]
        );
        return;
      }

      if (response.ok && data.status === "ok") {
        const { token, data: userData } = data;
        await updateTokenOnServer(token);


        if (
          data.data.status == "active" ||
          data.data.status == "accepted-for-demo"
        ) {
          // Store token and user data in AsyncStorage
          await AsyncStorage.multiSet([
            ["token", token],
            ["name", userData.service_provider_profile.name],
            ["photo", userData?.service_provider_profile.photo ?? ""],
            ["code", JSON.stringify(userData.id)],
            ["nameAr", userData.service_provider_profile.name_ar],
          ]);
          // Reset form
          setMobileno("");
          setPassword("");

          // Navigate to home screen
          navigation.replace("HomeScreen");
        } else if (data.data?.registration_step != null) {
          if (data.data?.registration_step != 1) {
            console.log(data.data.registration_step !== null, "logged in : ");
            await AsyncStorage.setItem(
              "register_step",
              data.data?.registration_step
            );
            await AsyncStorage.setItem("token", token);
          }

          if (data.data?.registration_step == 1) {
            navigation.replace("SignupVerify", {
              details: { code: "3", mobile: mobileno },
            });
          } else if (data.data?.registration_step == 2) {
            navigation.replace("SignupDocuments");
          } else if (data.data?.registration_step == 3) {
            navigation.replace("SignupGoals");
          }
        }
      } else {
        Alert.alert(
          translations[language]?.page31?.translations?.alert3 || "Error",
          data.message ||
            translations[language]?.page31?.translations?.alert5 ||
            "Login failed. Please try again.",
          [
            {
              text:
                translations[language]?.page31?.translations?.alert1 || "Ok",
            },
          ]
        );
      }
    } catch (error) {
      Alert.alert(
        translations[language]?.page31?.translations?.alert3 || "Error",
        translations[language]?.page31?.translations?.alert6 ||
          "Network error. Please check your connection and try again.",
        [{ text: translations[language]?.page31?.translations?.alert1 || "Ok" }]
      );
    } finally {
      setLoading(false);
    }
  };

  // Expo Token Update function
  const updateTokenOnServer = async (AuthToken) => {
    if (!expoPushToken) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}service-provider/update-expo-token`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${AuthToken}`,
          },
          body: JSON.stringify({ token: expoPushToken, device: Platform.OS }),
        }
      );

      if (!response.ok) {
        console.error("Failed to update token on server:", response.status);
      }
    } catch (error) {
      console.error("Failed to update the token on the server:", error);
    }
  };

  const handleFocus = (inputPosition) => {
    // scrollViewRef.current?.scrollTo({ y: inputPosition, animated: true });
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({
        y: inputPosition,
        animated: true,
      });
    }, 170);
  };

  const resetScroll = () => {
    scrollViewRef.current?.scrollTo({ x: 0, y: 0, animated: true });
  };

  let navigateToLanguageSelection = async () => {
    await AsyncStorage.getItem("language"); // Retrieve the item
    await AsyncStorage.removeItem("language");
    navigation.navigate("LanguageSelection");
  };

  return (
    <View>
      <LinearGradient
        colors={["#114567", "#001A3D"]}
        style={[tailwind`h-full`, styles.gradient]}
      >
        <ScrollView ref={scrollViewRef} keyboardShouldPersistTaps="handled">
          <TouchableOpacity
            onPress={() => navigateToLanguageSelection()}
            style={tailwind`absolute top-10 left-5 z-10 pt-15`}
          >
            <Ionicons
              name={language == "ar" ? "arrow-forward" : "arrow-back"}
              size={24}
              color="white"
            />
          </TouchableOpacity>
          <LoginLogoContainer />
          <Text style={tailwind`text-center m-3 text-3xl font-bold text-white`}>
            {translations[language]?.page31?.translations?.title1 ||
              "Trainer Login"}
          </Text>

          <View style={tailwind`relative mb-1`}>
            <View style={tailwind`flex-row pl-5 pr-5`}>
              <Text style={tailwind`text-white`}>
                {translations[language]?.page31?.translations?.label1 ||
                  "Phone"}
              </Text>
            </View>
            <View style={tailwind`flex-row items-center m-5`}>
              <View style={tailwind`w-20`}>
                <Text
                  style={tailwind`flex-1 flex-row text-white p-3  mr-2 text-center border bg-[#041F37] border-[#0E6AAD] rounded-md`}
                >
                  +966
                </Text>
              </View>
              <View
                style={tailwind`flex-1 flex-row items-center border  p-2 pb-3 text-white bg-[#041F37] border-[#0E6AAD] rounded-md`}
              >
                <TextInput
                  style={[
                    tailwind`flex-1 text-white`,
                    { textAlign: language === "ar" ? "right" : "left" },
                  ]}
                  placeholder={
                    translations[language]?.page31?.translations
                      ?.placeholder1 || "Enter your phone number"
                  }
                  placeholderTextColor="#6B7D8E"
                  value={mobileno}
                  onChangeText={setMobileno}
                  keyboardType="numeric"
                  onFocus={() => handleFocus(1)}
                  onBlur={() => resetScroll()}
                />
                <Feather name="phone" size={24} color="#6B7D8E" />
              </View>
            </View>
          </View>
          {login_Type == "pass" && (
            <View style={tailwind`relative`}>
              <View style={tailwind`flex-row pl-5 pr-5`}>
                <Text style={tailwind`text-white`}>
                  {translations[language]?.page31?.translations?.label2 ||
                    "Password"}
                </Text>
              </View>
              <View
                style={tailwind`flex-row items-center bg-[#041F37] border-2 border-[#0E6AAD] rounded-md m-5 px-4 py-3`}
              >
                <TextInput
                  style={[
                    tailwind`flex-1 text-white`,
                    { textAlign: language === "ar" ? "right" : "left" },
                  ]}
                  placeholder={
                    translations[language]?.page31?.translations
                      ?.placeholder2 || "Enter Password"
                  }
                  placeholderTextColor="#6B7D8E"
                  secureTextEntry={!passwordVisible}
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => handleFocus(100)}
                  onBlur={() => resetScroll()}
                />

                <TouchableOpacity
                  onPress={() => setPasswordVisible(!passwordVisible)}
                >
                  <Feather
                    name={passwordVisible ? "eye" : "eye-off"}
                    size={24}
                    color="#6B7D8E"
                    style={tailwind`ml-2`}
                  />
                </TouchableOpacity>
                <Feather
                  name="lock"
                  size={24}
                  color="#6B7D8E"
                  style={tailwind`ml-2`}
                />
              </View>
            </View>
          )}
          <View style={tailwind`relative`}>
            <TouchableOpacity
              onPress={() => navigation.navigate("ForgotPasswordScreen")}
              style={tailwind`mr-5 mb-5 `}
            >
              <Text style={tailwind`text-white text-right`}>
                {translations[language]?.page31?.translations?.link1 ||
                  "Forgot Password?"}
              </Text>
            </TouchableOpacity>
          </View>

          <MainButton
            txt={
              translations[language]?.page31?.translations?.button ?? "Login"
            }
            onPress={loading ? null : handleLogin}
            loading={loading}
          />
          {/* <MainButton
            txt={
              translations[language]?.page31?.translations?.button ?? "Signup"
            }
            onPress={() => navigation.navigate("SignupScreen")}
          /> */}

          <View style={tailwind`mb-5`}></View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({});
