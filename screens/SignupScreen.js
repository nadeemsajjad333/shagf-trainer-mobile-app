import React, { useContext, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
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
import { MainButton, MyHeader } from "../components/Button";
import DateTimePicker from "@react-native-community/datetimepicker";
import moment from "moment";
import { RoleContext } from "../context/RoleContext";

const SignupScreen = () => {
  const navigation = useNavigation();
  const nav = useNavigation();

  const [mobileno, setMobileno] = useState("");
  const [fullName, setFullName] = useState("");

  const [nationalID, setNationalID] = useState("");
  const [workingType, setWorkingType] = useState("Freelance");
  const [selectedDays, setSelectedDays] = useState([]);
  const [address, setAddress] = useState("");

  const { role } = useContext(RoleContext);

  const types = {
    en: ["Freelance", "Full-time"],
    ar: ["العمل الحر", "دوام كامل"],
  };
  const arToEnMap = {
    "العمل الحر": "Freelance",
    "دوام كامل": "Full-time",
  };
  // const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat','Sun', ];
  const days = {
    en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    ar: [
      "الأحد",
      "الاثنين",
      "الثلاثاء",
      "الأربعاء",
      "الخميس",
      "الجمعة",
      "السبت",
    ],
  };

  const arToEnDaysMap = Object.fromEntries(
    days.ar.map((arDay, index) => [arDay, days.en[index]]),
  );

  const [startTime, setStartTime] = useState(null); // 9:00 AM
  const [endTime, setEndTime] = useState(null); // 5:00 PM
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  // console.log(showStartPicker, 'showStartPicker  : ', moment(startTime).format('hh:mm A'));

  const formatTime = (date) => {
    if (!date) return "--:--";
    return date?.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const toggleDay = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const [expoPushToken, setExpoPushToken] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef(null);

  const { language, translations } = useContext(LanguageContext);

  useEffect(() => {
    const checkLogin = async () => {
      const storedToken = await AsyncStorage.getItem("token");
      const expoPushToken = await AsyncStorage.getItem("expoPushToken");

      setExpoPushToken(expoPushToken);
      if (storedToken) {
        navigation.navigate("HomeScreen");
      }
    };

    checkLogin();
  }, []);
  // p1
  // console.log('arToEnMap: ',moment(startTime).format("hh:mm A"));

  const handleSignup = async () => {
    if (
      !mobileno ||
      !fullName ||
      !nationalID ||
      selectedDays.length < 1 ||
      !startTime ||
      !endTime
    ) {
      Alert.alert(
        translations[language]?.page31?.translations?.alert3 || "Error",
        translations[language]?.page62?.translations?.form ||
          "Please fill complete form ",
        [
          {
            text: translations[language]?.page31?.translations?.alert1 || "Ok",
          },
        ],
      );
      return;
    }

    const workingDaysToSend = selectedDays.map(
      (day) => arToEnDaysMap[day] || day, // fallback if already in English
    );

    setLoading(true);

    const fields = {
      mobileno,
      country_code_id: "3",
      // email:"asc@gmail.com",
      name: fullName,
      govt_id: nationalID,
      // gender:"male",
      // dob:"20-05-2025",
      address,
      work_type: arToEnMap[workingType],
      type: "freelancer",

      working_hour_from: moment(startTime).format("hh:mm A"),
      working_hour_to: moment(endTime).format("hh:mm A"),
      working_days: workingDaysToSend,
    };
    console.log("fields ******* : \n ", fields);

    try {
      const endpoint =
        role === "teacher"
          ? "teacher/register-teacher"
          : "service-provider/register-trainer";
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(fields),
      });

      const data = await response.json();

      console.log("sigup ******* : \t ", data);

      if (response.ok && data.status === "ok") {
        const { token, data: userData } = data;
        // await updateTokenOnServer(token);
        // Store token and user data in AsyncStorage
        // await AsyncStorage.setItem('register_step', data.data?.registration_step?.toString())
        // await AsyncStorage.setItem('token', data.data.token)

        // nav.navigate('SignupVerify')
        return navigation.navigate("SignupVerify", {
          details: { code: "3", mobile: mobileno, type: "signup" },
        });

        // Reset form
        setMobileno("");

        // Navigate to home screen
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
          ],
        );
      }
    } catch (error) {
      console.error("Error logging in:", error);
      Alert.alert(
        translations[language]?.page31?.translations?.alert3 || "Error",
        translations[language]?.page31?.translations?.alert6 ||
          "Network error. Please check your connection and try again.",
        [
          {
            text: translations[language]?.page31?.translations?.alert1 || "Ok",
          },
        ],
      );
    } finally {
      setLoading(false);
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

  // console.log("tariner :",);

  return (
    <View>
      <LinearGradient
        colors={["#114567", "#001A3D"]}
        style={[tailwind`h-full`, styles.gradient]}
      >
        <ScrollView ref={scrollViewRef} keyboardShouldPersistTaps="handled">
          <View style={tailwind`mt-13 ml-5`}>
            <MyHeader
              txt={
                role === "teacher"
                  ? (translations[language]?.page62.translations.title5 ??
                    "Teacher 1Signup")
                  : (translations[language]?.page62.translations.title ??
                    "Trainer 1Signup")
              }
              back
            />
          </View>

          {/* Full Name */}
          <View style={tailwind`relative`}>
            <View style={tailwind`flex-row pl-5 pr-5`}>
              <Text style={tailwind`text-white`}>
                {translations[language]?.page62?.translations?.label1 ||
                  "Full Name"}
              </Text>
            </View>
            <View
              style={tailwind`flex-row items-center bg-[#041F37] border-2 border-[#0E6AAD] rounded-md mx-5 my-3 mt-2 px-4 py-2`}
            >
              <TextInput
                style={[
                  tailwind`flex-1 text-white`,
                  { textAlign: language === "ar" ? "right" : "left" },
                ]}
                placeholder={
                  translations[language]?.page62?.translations?.plac1 ||
                  "Enter Your Full Name"
                }
                placeholderTextColor="#6B7D8E"
                value={fullName}
                onChangeText={setFullName}
                onFocus={() => handleFocus(100)}
                onBlur={() => resetScroll()}
              />
            </View>
          </View>

          {/* Phone Num */}
          <View style={tailwind`relative mb-1`}>
            <View style={tailwind`flex-row pl-5 pr-5`}>
              <Text style={tailwind`text-white`}>
                {translations[language]?.page31?.translations?.label1 ||
                  "Phone"}
              </Text>
            </View>
            <View style={tailwind`flex-row items-center mx-5 my-3 mt-3`}>
              <View style={tailwind`w-20 h-12`}>
                <Text
                  style={tailwind`flex-1 flex-row text-white p-3 mr-2 text-center border bg-[#041F37] border-[#0E6AAD] rounded-md`}
                >
                  +966
                </Text>
              </View>
              <View
                style={tailwind`flex-1 h-12 flex-row items-center border p-2 pb-3 text-white bg-[#041F37] border-[#0E6AAD] rounded-md`}
              >
                <TextInput
                  style={[
                    tailwind`flex-1 text-white`,
                    { textAlign: language === "ar" ? "right" : "left" },
                  ]}
                  placeholder={
                    translations[language]?.page62?.translations?.plac ||
                    "Enter your phone number"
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

          {/* ID number */}
          <View style={tailwind`relative`}>
            <View style={tailwind`flex-row pl-5 pr-5`}>
              <Text style={tailwind`text-white`}>
                {translations[language]?.page62?.translations?.label3 ||
                  "National ID"}
              </Text>
            </View>
            <View
              style={tailwind`flex-row items-center bg-[#041F37] border-2 border-[#0E6AAD] rounded-md mx-5 my-3 mt-3 px-4 py-2`}
            >
              <TextInput
                style={[
                  tailwind`flex-1 text-white`,
                  { textAlign: language === "ar" ? "right" : "left" },
                ]}
                placeholder={
                  translations[language]?.page62?.translations?.plac3 ||
                  "Enter your national id number"
                }
                placeholderTextColor="#6B7D8E"
                value={nationalID}
                keyboardType="numeric"
                onChangeText={setNationalID}
                onFocus={() => handleFocus(100)}
                onBlur={() => resetScroll()}
              />
            </View>
          </View>

          {/* address */}
          <View style={tailwind`relative`}>
            <View style={tailwind`flex-row pl-5 pr-5`}>
              <Text style={tailwind`text-white`}>
                {translations[language]?.page62?.translations?.label4 ||
                  "Address"}
              </Text>
            </View>
            <View
              style={tailwind`flex-row items-center bg-[#041F37] border-2 border-[#0E6AAD] rounded-md mx-5 my-3 mt-3 px-4 py-2`}
            >
              <TextInput
                style={[
                  tailwind`flex-1 text-white`,
                  { textAlign: language === "ar" ? "right" : "left" },
                ]}
                placeholder={
                  translations[language]?.page62?.translations?.plac4 ||
                  "Enter your address "
                }
                placeholderTextColor="#6B7D8E"
                value={address}
                onChangeText={setAddress}
                onFocus={() => handleFocus(100)}
                onBlur={() => resetScroll()}
              />
            </View>
          </View>

          {/* working days */}
          <View style={tailwind`relative`}>
            <View style={tailwind`flex-row pl-5 pr-5`}>
              <Text style={tailwind`text-white`}>
                {translations[language]?.page62?.translations?.label5 ||
                  "Working days"}
              </Text>
            </View>
            <View
              style={tailwind`flex-row flex-wrap justify-between rounded-md mx-3 my-3 mt-1 px-2 py-2`}
            >
              <FlatList
                horizontal
                data={days[language]}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    key={item}
                    onPress={() => toggleDay(item)}
                    style={[
                      tailwind`px-5 py-2 rounded-4px mx-1`,
                      {
                        backgroundColor: selectedDays.includes(item)
                          ? "#0E6AAD"
                          : "#6B7D8E",
                      },
                    ]}
                  >
                    <Text style={tailwind`text-white`}>{item}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>

          {/* working hours */}
          <View style={tailwind`relative`}>
            <View style={tailwind`flex-row pl-5 pr-5`}>
              <Text style={tailwind`text-white`}>
                {translations[language]?.page62?.translations?.label7 ||
                  "Working hours"}
              </Text>
            </View>
            <View
              style={tailwind`flex-row justify-between rounded-md mx-3 mb-3 mt-1 px-4 py-2`}
            >
              <TouchableOpacity
                style={[
                  tailwind` px-3 py-2 border border-[#0E6AAD] rounded-4px`,
                  { backgroundColor: startTime ? "#0E6AAD" : "transparent" },
                ]}
                onPress={() => setShowStartPicker(true)}
              >
                <Text style={tailwind`text-white`}>
                  {translations[language]?.page62.translations.start}{" "}
                  {formatTime(startTime)}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  tailwind`px-3 py-2  border border-[#0E6AAD] rounded-4px`,
                  { backgroundColor: endTime ? "#0E6AAD" : "transparent" },
                ]}
                onPress={() => setShowEndPicker(true)}
              >
                <Text style={tailwind`text-white`}>
                  {translations[language]?.page62.translations.end}{" "}
                  {formatTime(endTime)}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Start Time Picker */}
            {showStartPicker && (
              <DateTimePicker
                value={startTime || new Date()}
                mode="time"
                style={{ backgroundColor: "#1e7cd3", marginHorizontal: 30 }}
                is24Hour={false}
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(event, selectedTime) => {
                  setShowStartPicker(false);
                  if (selectedTime) setStartTime(selectedTime);
                }}
              />
            )}

            {/* End Time Picker */}
            {showEndPicker && (
              <DateTimePicker
                value={endTime || new Date()}
                mode="time"
                is24Hour={false}
                display={Platform.OS === "ios" ? "spinner" : "default"}
                style={{ backgroundColor: "#1e7cd3", marginHorizontal: 30 }}
                onChange={(event, selectedTime) => {
                  setShowEndPicker(false);
                  if (selectedTime) setEndTime(selectedTime);
                }}
              />
            )}
            {/* </View> */}
          </View>

          {/* working Type */}
          <View style={tailwind`relative`}>
            <View style={tailwind`flex-row pl-5 pr-5`}>
              <Text style={tailwind`text-white`}>
                {translations[language]?.page62?.translations?.label6 ||
                  "Working Type"}
              </Text>
            </View>
            <View
              style={tailwind`flex-row items-center rounded-md mx-3 my-3 mt-1 px-4 py-3 justify-between`}
            >
              {types[language]?.map((type) => (
                <Pressable
                  key={type}
                  onPress={() => setWorkingType(type)}
                  style={[
                    tailwind`px-4 py-2.3 w-35 rounded-md`,
                    {
                      backgroundColor:
                        workingType === type ? "#0E6AAD" : "transparent",
                      borderColor: "#0E6AAD",
                      borderWidth: 1,
                    },
                  ]}
                >
                  <Text
                    style={tailwind`text-white text-center ${
                      workingType === type ? "font-bold" : "font-normal"
                    }`}
                  >
                    {type}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={tailwind`mb-5`}></View>
        </ScrollView>
        {!isKeyboardVisible && (
          <MainButton
            txt={
              translations[language]?.page62.translations.button1 ?? "Signup"
            }
            loading={loading}
            onPress={loading ? null : handleSignup}
            //  onPress={()=> nav.navigate('SignupVerify',{details:{code:'3',mobile:'2233445566'}}) }
          />
        )}
      </LinearGradient>
    </View>
  );
};

export default SignupScreen;

const styles = StyleSheet.create({});
