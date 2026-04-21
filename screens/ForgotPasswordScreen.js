import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import tailwind from "twrnc";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LanguageContext } from "../context/LanguageContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../env.json";
import { RoleContext } from "../context/RoleContext";

const ForgotPasswordScreen = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);

  const [mobileNumber, setMobileNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const { role } = useContext(RoleContext);

  useEffect(() => {
    let timer;
    if (otpSent && resendTimer > 0) {
      timer = setInterval(() => {
        setResendTimer((prevResendTimer) => prevResendTimer - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [otpSent, resendTimer]);

  const sendOtp = () => {
    setResendTimer(30);
    handleForgotPassword();
  };

  const handleForgotPassword = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}service-provider/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ mobileno: mobileNumber, language }),
        },
      );

      if (response.ok) {
        const data = await response.json();
        if (data.status === "ok") {
          setOtpSent(true);
        } else {
          Alert.alert(
            translations[language]?.page31?.translations?.alert3 || "Error",
            data.message,
            [
              {
                text:
                  translations[language]?.page31?.translations?.alert1 || "Ok",
              },
            ],
          );
        }
      } else {
        Alert.alert("Error", "An error occurred while sending OTP");
      }
    } catch (error) {
      console.error("Error sending OTP:", error);
      Alert.alert("Error", "An error occurred while sending OTP");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    setLoading(true);
    try {
      const endpoint =
        role === "teacher"
          ? "teacher/update-password-teacher"
          : "service-provider/update-password";
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mobileno: mobileNumber,
          password,
          language,
          otp,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === "ok") {
          const { token, data: userData } = data;
          await AsyncStorage.setItem("token", token);
          await AsyncStorage.setItem(
            "name",
            userData.service_provider_profile.name,
          );
          await AsyncStorage.setItem(
            "photo",
            userData.service_provider_profile.photo,
          );
          await AsyncStorage.setItem("code", JSON.stringify(userData.id));

          navigation.navigate("HomeScreen");
        } else {
          Alert.alert(
            translations[language]?.page31?.translations?.alert3 || "Error",
            data.message,
            [
              {
                text:
                  translations[language]?.page31?.translations?.alert1 || "Ok",
              },
            ],
          );
        }
      } else {
        Alert.alert("Error", "An error occurred while updating password");
      }
    } catch (error) {
      console.error("Error updating password:", error);
      Alert.alert("Error", "An error occurred while updating password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
      <LinearGradient
        colors={["#114567", "#001A3D"]}
        style={[tailwind`h-full pt-15`, styles.gradient]}
      >
        <View style={tailwind`ml-5 mr-5 flex-row justify-between items-center`}>
          <TouchableOpacity onPress={() => navigation.navigate("LoginScreen")}>
            <Feather
              name={language === "ar" ? "arrow-right" : "arrow-left"}
              size={24}
              color="white"
              style={[
                tailwind`p-2 rounded-md`,
                { borderColor: "#557890", backgroundColor: "#557890" },
              ]}
            />
          </TouchableOpacity>
          <View>
            <Text style={tailwind`text-white`}>
              {translations[language]?.page35?.translations?.title1 ||
                "Forgot Password"}
            </Text>
          </View>
          <View></View>
        </View>
        <View style={tailwind`flex-1 p-4 mt-10`}>
          {!otpSent ? (
            <View>
              <View style={tailwind`flex-row`}>
                <Text style={tailwind`mb-2 text-white`}>
                  {translations[language]?.page31?.translations?.label1 ||
                    "Phone"}
                </Text>
              </View>
              <View style={tailwind`flex-row items-center mb-10`}>
                <View style={tailwind`w-20`}>
                  <Text
                    style={tailwind`flex-1 text-white p-4  mr-2 text-center border bg-[#041F37] border-[#0E6AAD] rounded-md`}
                  >
                    +966
                  </Text>
                </View>
                <TextInput
                  style={[
                    tailwind`flex-1 border  p-3 pb-3 text-white bg-[#041F37] border-[#0E6AAD] rounded-md`,
                    { textAlign: language === "ar" ? "right" : "left" },
                  ]}
                  placeholder={
                    translations[language]?.page31?.translations
                      ?.placeholder1 || "Enter your phone number"
                  }
                  placeholderTextColor="#999"
                  keyboardType="phone-pad"
                  value={mobileNumber}
                  onChangeText={setMobileNumber}
                />
              </View>
              {loading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <TouchableOpacity
                  style={tailwind`px-4 py-4 rounded-md border-2 border-white`}
                  onPress={sendOtp}
                >
                  <Text style={tailwind`text-white text-center`}>
                    {translations[language]?.page35?.translations?.button1 ||
                      "Send OTP"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View>
              <Text style={tailwind`mb-2 text-white`}>
                {translations[language]?.page35?.translations?.label2 ||
                  "Enter OTP"}
              </Text>
              <TextInput
                style={[
                  tailwind`border p-4 mb-4 text-white bg-[#041F37] border-[#0E6AAD] rounded-md`,
                  { textAlign: language === "ar" ? "right" : "left" },
                ]}
                placeholder={
                  translations[language]?.page35?.translations?.placeholder2 ||
                  "OTP"
                }
                placeholderTextColor="#999"
                keyboardType="numeric"
                value={otp}
                onChangeText={setOtp}
                maxLength={4}
              />
              {resendTimer > 0 ? (
                <Text style={tailwind`text-right mb-4 text-white`}>
                  {translations[language]?.page35?.translations?.label3 ||
                    "Resend OTP in"}{" "}
                  {resendTimer}{" "}
                  {translations[language]?.page35?.translations?.label4 ||
                    "seconds"}
                </Text>
              ) : (
                <TouchableOpacity onPress={sendOtp}>
                  <Text style={tailwind`text-white text-right mb-4`}>
                    {translations[language]?.page35?.translations?.link1 ||
                      "Resend OTP"}
                  </Text>
                </TouchableOpacity>
              )}
              <Text style={tailwind`mb-2 text-white mt-10`}>
                {translations[language]?.page35?.translations?.label5 ||
                  "Enter New Password"}
              </Text>
              <View
                style={tailwind`flex-row items-center bg-[#041F37] border-2 border-[#0E6AAD] rounded-md px-4 py-3`}
              >
                <TextInput
                  style={[
                    tailwind`flex-1 text-white`,
                    { textAlign: language === "ar" ? "right" : "left" },
                  ]}
                  placeholder={
                    translations[language]?.page35?.translations
                      ?.placeholder5 || "Password"
                  }
                  placeholderTextColor="#999"
                  secureTextEntry={!passwordVisible}
                  value={password}
                  onChangeText={setPassword}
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
              </View>
              {loading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <TouchableOpacity
                  style={tailwind`px-4 py-4 rounded-md border-2 border-white mt-5`}
                  onPress={resetPassword}
                >
                  <Text style={tailwind`text-white text-center`}>
                    {translations[language]?.page35?.translations?.button2 ||
                      "Update Password"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </LinearGradient>
    </View>
  );
};

export default ForgotPasswordScreen;

const styles = StyleSheet.create({});
