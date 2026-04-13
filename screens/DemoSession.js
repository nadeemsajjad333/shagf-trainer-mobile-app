import React, { useContext, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  Platform,
  TextInput,
  Alert,
  Dimensions,
  Linking,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import tailwind from "twrnc";
import { Feather } from "@expo/vector-icons";
import Nav from "../components/Nav";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useNavigation } from "@react-navigation/native";
import { LanguageContext } from "../context/LanguageContext";
import { API_BASE_URL } from "../env.json";
import { useDispatch, useSelector } from "react-redux";
import { MainButton } from "../components/Button";
import Icon from "react-native-vector-icons/MaterialIcons";
import * as Calendar from "expo-calendar";

import moment from "moment";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RoleContext } from "../context/RoleContext";

const DemoSession = ({ route }) => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);
  const [startDate, setStartDate] = useState(null);
  const [mode, setMode] = useState("date");
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loader, setloader] = useState(false);
  const { width } = Dimensions.get("window");
  const { details } = route.params;

  const { role } = useContext(RoleContext);

  const isPast = moment().isAfter(
    moment(details?.start_date_time, "YYYY-MM-DD HH:mm:ss"),
  );

  const [startTime, setStartTime] = useState(null); // 9:00 AM
  const [showStartPicker, setShowStartPicker] = useState(false);

  const onStartDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || startDate;
    setShowStartDatePicker(false);
    setStartDate(currentDate);
  };

  const showStartDatepicker = () => {
    setShowStartDatePicker(true);
    setMode("date");
  };

  const onformatDate = (date) => {
    return date?.toISOString()?.split("T")[0];
  };
  const onformatTime = (date) => {
    return date?.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    setRefreshing(false);
  };

  const scheduleDemoSession = async () => {
    const date = moment(startDate).format("YYYY-MM-DD");
    const time = moment(startTime).format("HH:mm:ss");
    const token = await AsyncStorage.getItem("token");

    if (!startDate || !startTime) {
      Alert.alert("Error", "please choose meeting date and time");
      return false;
    } else {
      setloader(true);
      const payload = {
        start_time: time,
        start_date: date,
      };

      try {
        const endpoint =
          role === "teacher"
            ? "teacher/book-demo-session-teacher"
            : "service-provider/book-demo-session";
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
        if (data.status == 200) {
          Alert.alert("Session Scheduled", data.message, [
            { text: "ok", onPress: () => navigation.goBack() },
          ]);
        } else {
          Alert.alert("Error", data.message ?? "Something went wrong");
        }
        console.log(" Meeting Created1 : ", data);
        setloader(false);
      } catch (error) {
        setloader(false);
        console.log(" Meeting Created2  : ", error);

        // await AsyncStorage.removeItem('register_step');
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (timeString) => {
    const time = new Date(`2000-01-01T${timeString}`);
    return time.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const handleJoinMeeting = async () => {
    try {
      const supported = await Linking.canOpenURL(details.meet_link);
      if (supported) {
        await Linking.openURL(details.meet_link);
      } else {
        Alert.alert("Error", "Unable to open meeting link");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to open meeting link");
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "scheduled":
        return "#33B978";
      case "completed":
        return "#0E6AAD";
      case "cancelled":
        return "#FF6B6B";
      default:
        return "#33B978";
    }
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case "scheduled":
        return "schedule";
      case "completed":
        return "check-circle";
      case "cancelled":
        return "cancel";
      default:
        return "schedule";
    }
  };

  const addToCalendar = async () => {
    try {
      const { status } = await Calendar.requestCalendarPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission denied",
          "Calendar access is required to add this event.",
        );
        return;
      }

      const calendars = await Calendar.getCalendarsAsync();
      const defaultCalendar = calendars.find((cal) => cal.allowsModifications);

      if (!defaultCalendar) {
        Alert.alert("Error", "No editable calendar found.");
        return;
      }

      // Convert start and end times using moment-timezone
      const startDate = moment(
        details.start_date_time,
        "YYYY-MM-DD HH:mm:ss",
      ).toDate();
      const endDate = moment(startDate)
        .add(details.duration, "minutes")
        .toDate();

      console.log("startDate : ", startDate);

      await Calendar.createEventAsync(defaultCalendar.id, {
        title: "Online Meeting with Trainer",
        startDate,
        endDate,
        timeZone: details.timezone,
        location: "Google Meet",
        notes: `Join the meeting: ${details.meet_link}\nTrainer Phone: ${details.trainer_phone}`,
        alarms: [{ relativeOffset: -15 }], // 15 min before
      });

      Alert.alert("Success", "Event added to your calendar.");
    } catch (error) {
      console.error("Error adding to calendar:", error);
      Alert.alert("Error", "Could not add event to calendar.");
    }
  };

  return (
    <View>
      <LinearGradient
        colors={["#114567", "#001A3D"]}
        style={[tailwind`h-full pt-15`, styles.gradient]}
      >
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#00BFFF"]} // Customize loading indicator color
              tintColor={"#00BFFF"} // Customize loading indicator color
              progressBackgroundColor="#001F3F" // Deep navy blue background
            />
          }
        >
          <View
            style={tailwind`ml-5 mr-5 flex-row justify-between items-center`}
          >
            <TouchableOpacity onPress={() => navigation.navigate("HomeScreen")}>
              <Feather
                name={language == "ar" ? "arrow-right" : "arrow-left"}
                size={24}
                color="white"
                style={[
                  tailwind`p-2 rounded-md`,
                  { borderColor: "#557890", backgroundColor: "#557890" },
                ]}
              />
            </TouchableOpacity>
            <View>
              <Text style={tailwind`text-white text-xl font-500`}>
                {translations[language]?.page62?.translations?.demo_screen ||
                  "Demo Session"}
              </Text>
            </View>
            <View></View>
          </View>

          <View style={tailwind`mt-5 ml-5 mr-5`}>
            {!details?.duration && (
              <View style={tailwind`flex-row justify-center`}>
                <Text style={tailwind`text-white text-xl mb-7`}>
                  {translations[language]?.page32?.translations?.label100 ||
                    "Schedule Demo Session"}
                </Text>
              </View>
            )}

            {details?.duration ? (
              <>
                {/* Main Meeting Card */}
                <View style={styles.mainCard}>
                  {/* Status Badge */}
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(details.status) },
                    ]}
                  >
                    <Icon
                      name={getStatusIcon(details.status)}
                      size={16}
                      color="#FFFFFF"
                    />
                    <Text style={styles.statusText}>
                      {details.status.toUpperCase()}
                    </Text>
                  </View>

                  {/* Meeting Title */}
                  <View style={styles.titleSection}>
                    <Icon name="video-call" size={32} color="#33B978" />
                    <Text style={styles.meetingTitle}>
                      {translations[language]?.page62?.translations?.training ||
                        "Demo Session"}
                    </Text>
                  </View>

                  {/* Meeting Details Grid */}
                  <View style={styles.detailsGrid}>
                    {/* Date Card */}
                    <View
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        justifyContent: "space-between",
                        width: "100%",
                      }}
                    >
                      <View
                        style={[
                          styles.detailCard,
                          { width: (width - 100) / 2 },
                        ]}
                      >
                        <View style={styles.detailHeader}>
                          <Icon
                            name="calendar-today"
                            size={20}
                            color="#33B978"
                          />
                          <Text style={styles.detailLabel}>
                            {translations[language]?.page62?.translations
                              ?.date || "Date"}{" "}
                          </Text>
                        </View>
                        <Text style={styles.detailValue}>
                          {formatDate(details.start_date)}
                        </Text>
                      </View>

                      {/* Time Card */}
                      <View
                        style={[
                          styles.detailCard,
                          { width: (width - 100) / 2 },
                        ]}
                      >
                        <View style={styles.detailHeader}>
                          <Icon name="access-time" size={20} color="#33B978" />
                          <Text style={styles.detailLabel}>
                            {translations[language]?.page62?.translations
                              ?.time || "Time"}{" "}
                          </Text>
                        </View>
                        <Text style={styles.detailValue}>
                          {formatTime(details.start_time)}
                        </Text>
                      </View>
                    </View>

                    {/* Duration Card */}
                    {/* <View style={[styles.detailCard,{ width: (width - 80) / 2}]}>
                  <View style={styles.detailHeader}>
                    <Icon name="timer" size={20} color="#33B978" />
                    <Text style={styles.detailLabel}>Duration</Text>
                  </View>
                  <Text style={styles.detailValue}>{details.duration} minutes</Text>
                </View> */}

                    {/* Timezone Card */}
                    {/* <View style={[styles.detailCard,{ width: (width - 80) / 2}]}>
                  <View style={styles.detailHeader}>
                    <Icon name="public" size={20} color="#33B978" />
                    <Text style={styles.detailLabel}>Timezone</Text>
                  </View>
                  <Text style={styles.detailValue}>{details.timezone}</Text>
                </View> */}
                  </View>

                  {/* Contact Information */}
                  <View style={styles.contactCard}>
                    <View style={styles.contactHeader}>
                      <Icon name="person" size={24} color="#33B978" />
                      <Text style={styles.contactTitle}>Trainer Contact</Text>
                    </View>
                    <View style={styles.contactInfo}>
                      <Icon name="phone" size={18} color="#FFFFFF" />
                      <Text style={styles.contactText}>
                        {details.trainer_phone}
                      </Text>
                    </View>
                  </View>

                  {/* Meeting Link Section */}
                  {/* <View style={styles.linkSection}>
                <Text style={styles.linkLabel}>Meeting Link</Text>
                <TouchableOpacity style={styles.linkCard} onPress={handleJoinMeeting}>
                  <View style={styles.linkContent}>
                    <Icon name="link" size={20} color="#33B978" />
                    <Text style={styles.linkText} numberOfLines={1}>
                      {details.meet_link}
                    </Text>
                  </View>
                  <Icon name="open-in-new" size={20} color="#33B978" />
                </TouchableOpacity>
              </View> */}

                  {/* Action Buttons */}
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.joinButton}
                      onPress={handleJoinMeeting}
                    >
                      <Icon name="videocam" size={20} color="#FFFFFF" />
                      <Text style={styles.joinButtonText}>
                        {translations[language]?.page62?.translations?.join ||
                          "Join"}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.secondaryButton}
                      onPress={() => addToCalendar()}
                    >
                      <Icon name="event" size={20} color="#33B978" />
                      <Text style={styles.secondaryButtonText}>
                        {translations[language]?.page62?.translations?.add_to ||
                          "Add to Calendar"}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* Meeting Info Footer */}
                  <View style={styles.footer}>
                    <Text style={styles.footerText}>
                      Meeting ID: {details.id}
                    </Text>
                    <Text style={styles.footerText}>
                      Created:{" "}
                      {new Date(details.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              </>
            ) : (
              <>
                <View style={tailwind`mb-4 items-center`}>
                  <View
                    style={tailwind`w-[100%] h-50 relative items-center justify-center`}
                  >
                    <Image
                      source={require("../assets/images/demo.jpg")}
                      style={tailwind`w-[98%] h-50 rounded-xl`}
                      resizeMode="cover"
                    />
                  </View>
                </View>

                <View style={tailwind`flex-row justify-between w-full mb-4`}>
                  <View style={tailwind`w-full`}>
                    <View style={tailwind`flex-row`}>
                      <Text style={tailwind`text-white mb-4`}>
                        {translations[language]?.page32?.translations
                          ?.label100 || "Choose Date"}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={showStartDatepicker}>
                      <TextInput
                        style={[
                          tailwind`px-4 py-3 text-white rounded-md border-[#0863b5] border-2`,
                          styles.input,
                          {
                            flex: 1,
                            marginRight: 5,
                            textAlign: language === "ar" ? "right" : "left",
                          },
                        ]}
                        placeholder={"Choose date"}
                        // placeholder={formatDate(startDate)}

                        value={onformatDate(startDate)}
                        placeholderTextColor="#6B7D8E"
                        editable={false}
                        pointerEvents="none"
                      />
                      <Feather
                        name="calendar"
                        size={24}
                        color="#6B7D8E"
                        style={tailwind`absolute right-4 top-3.5`}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={tailwind`flex-row justify-between w-full mb-6`}>
                  <View style={tailwind`w-full`}>
                    <View style={tailwind`flex-row`}>
                      <Text style={tailwind`text-white mb-4`}>
                        {translations[language]?.page32?.translations
                          ?.label100 || "Choose Time"}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={() => setShowStartPicker(true)}>
                      <TextInput
                        style={[
                          tailwind`px-4 py-3 text-white rounded-md border-[#0863b5] border-2`,
                          styles.input,
                          {
                            flex: 1,
                            marginRight: 5,
                            textAlign: language === "ar" ? "right" : "left",
                          },
                        ]}
                        placeholder={"Choose time"}
                        // placeholder={formatDate(startDate)}

                        value={onformatTime(startTime)}
                        placeholderTextColor="#6B7D8E"
                        editable={false}
                        pointerEvents="none"
                      />
                      <Feather
                        name="calendar"
                        size={24}
                        color="#6B7D8E"
                        style={tailwind`absolute right-4 top-3.5`}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </>
            )}

            {/* Start date Picker */}
            {showStartPicker && (
              <DateTimePicker
                value={startTime || new Date()}
                mode="time"
                style={{ backgroundColor: "white", alignSelf: "flex-end" }}
                is24Hour={false}
                display={Platform.OS === "ios" ? "calendar" : "default"}
                onChange={(event, selectedTime) => {
                  setShowStartPicker(false);
                  if (selectedTime) setStartTime(selectedTime);
                }}
              />
            )}

            {/* start time Picker */}
            {showStartDatePicker && (
              <View style={{ marginVertical: 0 }}>
                <DateTimePicker
                  testID="dateTimePicker"
                  value={startDate || new Date()}
                  mode={mode}
                  is24Hour={true}
                  style={{ backgroundColor: "white", alignSelf: "flex-end" }}
                  // display="default"

                  display={Platform.OS === "ios" ? "calendar" : "default"}
                  design="material"
                  onChange={onStartDateChange}
                />
              </View>
            )}
          </View>
        </ScrollView>
        {!details?.duration && (
          <View style={tailwind`absolute w-full bottom-16`}>
            <MainButton
              loading={loader}
              txt="Schedule"
              onPress={scheduleDemoSession}
            />
          </View>
        )}
      </LinearGradient>
      <Nav />
    </View>
  );
};

export default DemoSession;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#041F37",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 50,
    backgroundColor: "#041F37",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    flex: 1,
    textAlign: "center",
  },
  placeholder: {
    width: 40,
  },
  mainCard: {
    // margin: 20,
    backgroundColor: "rgba(51, 185, 120, 0.1)",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(51, 185, 120, 0.3)",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
  },
  statusText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  titleSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  meetingTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginLeft: 12,
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  detailCard: {
    backgroundColor: "rgba(14, 106, 173, 0.3)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#0E6AAD",
  },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: "#FFFFFF",
    marginLeft: 6,
    opacity: 0.8,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  contactCard: {
    backgroundColor: "rgba(14, 106, 173, 0.2)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#0E6AAD",
  },
  contactHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginLeft: 8,
  },
  contactInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  contactText: {
    fontSize: 14,
    color: "#FFFFFF",
    marginLeft: 8,
  },
  linkSection: {
    marginBottom: 24,
  },
  linkLabel: {
    fontSize: 14,
    color: "#FFFFFF",
    marginBottom: 8,
    opacity: 0.8,
  },
  linkCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(51, 185, 120, 0.2)",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(51, 185, 120, 0.5)",
  },
  linkContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  linkText: {
    fontSize: 12,
    color: "#FFFFFF",
    marginLeft: 8,
    flex: 1,
  },
  actionButtons: {
    marginBottom: 20,
  },
  joinButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#33B978",
    borderRadius: 12,
    paddingVertical: 16,
    marginBottom: 12,
  },
  joinButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginLeft: 8,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    borderRadius: 12,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: "#33B978",
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#33B978",
    marginLeft: 8,
  },
  footer: {
    alignItems: "center",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },
  footerText: {
    fontSize: 12,
    color: "#FFFFFF",
    opacity: 0.6,
    marginBottom: 4,
  },
});
