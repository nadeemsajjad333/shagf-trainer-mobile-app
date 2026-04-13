import React, { useContext, useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Keyboard,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Pressable,
  StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { LanguageContext } from "../context/LanguageContext";
import { API_BASE_URL } from "../env.json";
import { MainButton, MyHeader } from "../components/Button";
import DateTimePicker from "@react-native-community/datetimepicker";
import moment from "moment";
import tailwind from "twrnc";
import { RoleContext } from "../context/RoleContext";

const SignupScreen = () => {
  const navigation = useNavigation();
  const [mobileno, setMobileno] = useState("");
  const [fullName, setFullName] = useState("");
  const [nationalID, setNationalID] = useState("");
  const [workingType, setWorkingType] = useState("Freelance");
  const [selectedDays, setSelectedDays] = useState([]);
  const [address, setAddress] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const { role } = useContext(RoleContext);

  const arToEnDaysMap = Object.fromEntries(
    days.ar.map((arDay, index) => [arDay, days.en[index]]),
  );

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
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const scrollViewRef = useRef(null);
  const { language, translations } = useContext(LanguageContext);

  const types = {
    en: ["Freelance", "Full-time"],
    ar: ["العمل الحر", "دوام كامل"],
  };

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
    const showkeyboard = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardVisible(true),
    );
    const hidekeyboard = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardVisible(false),
    );
    return () => {
      showkeyboard.remove();
      hidekeyboard.remove();
    };
  }, []);

  // const toggleDay = (day) => {
  //   setSelectedDays((prev) =>
  //     prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
  //   );
  // };

  // const formatTime = (date) => {
  //   if (!date) return "--:--";
  //   return moment(date).format("hh:mm A");
  // };

  // const handleSignup = async () => {
  //   if (!mobileno || !fullName || !nationalID || selectedDays.length < 1 || !startTime || !endTime) {
  //     Alert.alert("Error", "Please fill out the complete form.");
  //     return;
  //   }

  //   setLoading(true);
  //   try {
  //     const response = await fetch(`${API_BASE_URL}service-provider/register-trainer`, {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({
  //         mobileno,
  //         country_code_id: "3",
  //         name: fullName,
  //         govt_id: nationalID,
  //         address,
  //         work_type: workingType,
  //         type: "freelancer",
  //         working_hour_from: formatTime(startTime),
  //         working_hour_to: formatTime(endTime),
  //         working_days: selectedDays,
  //       }),
  //     });

  //     const data = await response.json();
  //     if (response.ok && data.status === "ok") {
  //       navigation.navigate("SignupVerify", {
  //         details: { code: "3", mobile: mobileno, type: "signup" },
  //       });
  //     } else {
  //       Alert.alert("Error", data.message || "Signup failed. Please try again.");
  //     }
  //   } catch (err) {
  //     Alert.alert("Network Error", "Please check your internet connection and try again.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  return (
    <View style={tailwind`flex-1`}>
      <LinearGradient
        colors={["#0A2E46", "#00152C"]}
        style={tailwind`flex-1 px-5 pt-12`}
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

            {/* Phone */}
            <Text style={styles.label}>Phone</Text>
            <View style={styles.phoneRow}>
              <Text style={styles.countryCode}>+966</Text>
              <TextInput
                style={[{ flex: 1, marginLeft: 10 }]}
                placeholder="Enter your phone number"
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
                // value={mobileno}
                onChangeText={setMobileno}
              />
              <Feather name="phone" size={22} color="#6B7D8E" />
            </View>

            {/* National ID */}
            <Text style={styles.label}>National ID</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your national ID"
              placeholderTextColor="#6B7D8E"
              value={nationalID}
              keyboardType="numeric"
              onChangeText={setNationalID}
            />

            {/* Address */}
            <Text style={styles.label}>Address</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your address"
              placeholderTextColor="#6B7D8E"
              value={address}
              onChangeText={setAddress}
            />

            {/* Working Days */}
            <Text style={styles.label}>Working Days</Text>
            <FlatList
              horizontal
              data={days[language]}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  activeOpacity={0.6}
                  onPress={() => toggleDay(item)}
                  style={[
                    styles.dayButton,
                    selectedDays.includes(item) && styles.daySelected,
                  ]}
                >
                  <Text style={styles.dayText}>{item}</Text>
                </TouchableOpacity>
              )}
            />

            {/* Working Hours */}
            <Text style={styles.label}>Working Hours</Text>
            <View style={tailwind`flex-row justify-between`}>
              <TouchableOpacity
                onPress={() => setShowStartPicker(true)}
                style={styles.timeButton}
              >
                <Text style={styles.timeText}>
                  Start: {formatTime(startTime)}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setShowEndPicker(true)}
                style={styles.timeButton}
              >
                <Text style={styles.timeText}>End: {formatTime(endTime)}</Text>
              </TouchableOpacity>
            </View>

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

            {/* Working Type */}
            <Text style={styles.label}>Working Type</Text>
            <View style={tailwind`flex-row justify-between`}>
              {types[language].map((type) => (
                <Pressable
                  key={type}
                  onPress={() => setWorkingType(type)}
                  style={[
                    styles.typeButton,
                    workingType === type && styles.typeSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.typeText,
                      workingType === type && styles.typeSelectedText,
                    ]}
                  >
                    {type}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        {!isKeyboardVisible && (
          <MainButton
            txt={
              translations[language]?.page62.translations.button1 ?? "Signup"
            }
            loading={loading}
            onPress={!loading ? handleSignup : null}
          />
        )}
      </LinearGradient>
    </View>
  );
};

export default SignupScreen;

const styles = StyleSheet.create({
  label: {
    color: "#E0ECFF",
    fontSize: 15,
    fontWeight: "600",
    marginTop: 15,
    marginBottom: 12,
  },
  input: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "#1E90FF",
    color: "white",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1E90FF",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  countryCode: {
    color: "#E0ECFF",
    fontSize: 15,
    fontWeight: "600",
  },
  dayButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: "#3A506B",
    marginHorizontal: 4,
  },
  daySelected: {
    backgroundColor: "#1E90FF",
  },
  dayText: {
    color: "#fff",
    fontWeight: "500",
  },
  timeButton: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: "#1E90FF",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginHorizontal: 5,
    alignItems: "center",
  },
  timeText: {
    color: "#E0ECFF",
    fontSize: 14,
  },
  typeButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#1E90FF",
    borderRadius: 10,
    paddingVertical: 10,
    marginHorizontal: 5,
    alignItems: "center",
  },
  typeSelected: {
    backgroundColor: "#1E90FF",
  },
  typeText: {
    color: "#E0ECFF",
    fontWeight: "500",
  },
  typeSelectedText: {
    color: "#fff",
    fontWeight: "700",
  },
});
