import React, { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import tailwind from "twrnc";
import { Feather } from "@expo/vector-icons";
import Nav from "../components/Nav";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { LanguageContext } from "../context/LanguageContext";
import { API_BASE_URL } from "../env.json";
import { RoleContext } from "../context/RoleContext";

const SlotsScreen = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);
  const { role } = useContext(RoleContext);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(() => {
    const next30Days = new Date();
    next30Days.setDate(next30Days.getDate() + 15);
    return next30Days;
  });

  const [loading, setLoading] = useState(true);
  const [slotData, setSlotData] = useState([]);
  const [mode, setMode] = useState("date");
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = new Animated.Value(0);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const onStartDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || startDate;
    setShowStartDatePicker(false);
    setStartDate(currentDate);
  };

  const onEndDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || endDate;
    setShowEndDatePicker(false);
    setEndDate(currentDate);
  };

  const formatDate = (date) => {
    return date.toISOString().split("T")[0];
  };

  const showStartDatepicker = () => {
    setMode("date");
    setShowEndDatePicker(false);
    setShowStartDatePicker(true);
  };

  const showEndDatepicker = () => {
    setMode("date");
    setShowStartDatePicker(false);
    setShowEndDatePicker(true);
  };

  const fetchSlotData = async () => {
    setLoading(true);
    try {
      const storedToken = await AsyncStorage.getItem("token");
      if (storedToken) {
        const endpoint =
          role === "teacher"
            ? "teacher/slots-teacher"
            : "service-provider/slots";
        const response = await fetch(
          `${API_BASE_URL}${endpoint}?date=${formatDate(
            startDate,
          )}&end_date=${formatDate(endDate)}`,
          { headers: { Authorization: `Bearer ${storedToken}` } },
        );
        if (response.ok) {
          const data = await response.json();
          if (data.status === "ok") {
            setSlotData(data.data || []);
          }
        } else {
          console.error("Failed to fetch slot data:", response.statusText);
        }
      } else {
        console.error("No token found");
      }
    } catch (error) {
      console.error("Error fetching slot data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSlotData();
  }, [endDate]);

  const onRefresh = async () => {
    await fetchSlotData();
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#114567", "#001A3D"]} style={styles.gradient}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.navigate("ProfileScreen")}
            style={styles.backButton}
          >
            <Feather
              name={language === "ar" ? "arrow-right" : "arrow-left"}
              size={20}
              color="white"
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {translations[language]?.page33?.translations?.label3 || "Slots"}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Date Pickers */}
        <Animated.View style={[styles.dateContainer, { opacity: fadeAnim }]}>
          <View style={styles.dateBox}>
            <Text style={styles.dateLabel}>
              {translations[language]?.page32?.translations?.label10 ||
                "Date From"}
            </Text>
            <TouchableOpacity
              onPress={showStartDatepicker}
              style={styles.inputWrapper}
            >
              <Feather name="calendar" size={20} color="#6B7D8E" />
              <TextInput
                style={styles.input}
                value={formatDate(startDate)}
                editable={false}
                onPress={showStartDatepicker}
                placeholderTextColor="#6B7D8E"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.dateBox}>
            <Text style={styles.dateLabel}>
              {translations[language]?.page32?.translations?.label11 ||
                "Date To"}
            </Text>
            <TouchableOpacity
              onPress={showEndDatepicker}
              style={styles.inputWrapper}
            >
              <Feather name="calendar" size={20} color="#6B7D8E" />
              <TextInput
                style={styles.input}
                value={formatDate(endDate)}
                editable={false}
                onPress={showEndDatepicker}
                placeholderTextColor="#6B7D8E"
              />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {showStartDatePicker && (
          <DateTimePicker
            testID="startDatePicker"
            value={startDate}
            mode={mode}
            display="spinner"
            themeVariant="dark"
            onChange={onStartDateChange}
          />
        )}
        {showEndDatePicker && (
          <DateTimePicker
            testID="endDatePicker"
            value={endDate}
            mode={mode}
            display="spinner"
            themeVariant="dark"
            onChange={onEndDateChange}
          />
        )}

        {/* Slot Table */}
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
          contentContainerStyle={{ paddingBottom: 130 }}
        >
          <View style={styles.tableHeader}>
            <Text style={styles.tableHeaderText}>
              {translations[language]?.page32?.translations?.label5 || "Date"}
            </Text>
            <Text style={styles.tableHeaderText}>
              {translations[language]?.page32?.translations?.label4 || "Time"}
            </Text>
            <Text style={styles.tableHeaderText}>
              {translations[language]?.page32?.translations?.label9 || "Status"}
            </Text>
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#00BFFF"
              style={tailwind`mt-10`}
            />
          ) : slotData.length === 0 ? (
            <Text style={styles.noDataText}>No slots found</Text>
          ) : (
            slotData.map((timeSlot, index) => (
              <Animated.View key={index} style={[styles.slotCard]}>
                <Text style={styles.slotText}>{timeSlot.date}</Text>
                <Text style={styles.slotText}>{timeSlot.time}</Text>
                <Text
                  style={[
                    styles.status,
                    {
                      color:
                        timeSlot.status === "available" ? "#10B981" : "#F97316",
                    },
                  ]}
                >
                  {timeSlot.status}
                </Text>
              </Animated.View>
            ))
          )}
        </ScrollView>
      </LinearGradient>
      <Nav />
    </View>
  );
};

export default SlotsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#001A3D" },
  gradient: { flex: 1, paddingTop: 60 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
  },
  backButton: {
    backgroundColor: "#557890",
    borderRadius: 10,
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  dateContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    marginTop: 25,
    marginBottom: 15,
  },
  dateBox: { width: "48%" },
  dateLabel: { color: "#C2D4E5", marginBottom: 8, fontSize: 14 },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(85,120,144,0.25)",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 50,
    borderWidth: 1,
    borderColor: "#557890",
  },
  input: {
    flex: 1,
    color: "white",
    fontSize: 16,
    marginLeft: 10,
  },
  tableHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#557890",
    marginHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  tableHeaderText: {
    color: "#FFFFFF",
    fontWeight: "600",
    width: "33%",
    textAlign: "center",
  },
  slotCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 18,
    marginTop: 10,
    paddingVertical: 14,
    paddingHorizontal: 10,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#557890",
  },
  slotText: { color: "#E2E8F0", textAlign: "center", width: "33%" },
  status: { textAlign: "center", width: "33%", fontWeight: "600" },
  noDataText: {
    textAlign: "center",
    color: "#94A3B8",
    marginTop: 30,
    fontSize: 16,
  },
});
