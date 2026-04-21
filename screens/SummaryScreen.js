import React, { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import tailwind from "twrnc";
import Nav from "../components/Nav";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { LanguageContext } from "../context/LanguageContext";
import { API_BASE_URL } from "../env.json";
import { RoleContext } from "../context/RoleContext";

const SummaryScreen = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);

  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(() => {
    const next30 = new Date();
    next30.setDate(next30.getDate() + 30);
    return next30;
  });

  const [loading, setLoading] = useState(true);
  const [summaryData, setSummaryData] = useState(null);
  const [mode, setMode] = useState("date");
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { role } = useContext(RoleContext);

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

  const showStartDatepicker = () => {
    setMode("date");
    // Toggle visibility
    setShowStartDatePicker((prev) => !prev);
    // Ensure the other picker is hidden
    setShowEndDatePicker(false);
  };

  const showEndDatepicker = () => {
    setMode("date");
    // Toggle visibility
    setShowEndDatePicker((prev) => !prev);
    // Ensure the other picker is hidden
    setShowStartDatePicker(false);
  };

  const formatDate = (date) =>
    date ? date?.toISOString().split("T")[0] : null;

  const fetchData = async () => {
    setLoading(true);
    try {
      const storedToken = await AsyncStorage.getItem("token");
      if (storedToken) {
        const endpoint =
          role === "teacher"
            ? "teacher/summaryteacher"
            : "service-provider/summary";

        const response = await fetch(
          `${API_BASE_URL}${endpoint}?date=${formatDate(startDate)}&end_date=${formatDate(endDate)}`,
          {
            headers: {
              Authorization: `Bearer ${storedToken}`,
            },
          },
        );

        if (response.ok) {
          const data = await response.json();
          if (data.status === "ok") {
            setSummaryData(data.data);
          } else {
            console.error(data.message);
          }
        } else {
          console.error("Failed to fetch summary data:", response.statusText);
        }
      }
    } catch (error) {
      console.error("Error fetching summary data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [startDate, endDate]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#0A2740", "#001A3D"]}
        style={[tailwind`h-full pt-14`, styles.gradient]}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#00BFFF"]}
              tintColor={"#00BFFF"}
              progressBackgroundColor="#001F3F"
            />
          }
        >
          {/* Header */}
          <View style={tailwind`flex-row justify-between items-center px-5`}>
            <TouchableOpacity
              onPress={() => navigation.navigate("ProfileScreen")}
              style={styles.iconContainer}
            >
              <Feather
                name={language === "ar" ? "arrow-right" : "arrow-left"}
                size={22}
                color="white"
              />
            </TouchableOpacity>
            <Text style={styles.titleText}>
              {translations[language]?.page33?.translations?.label2 ||
                "Summary"}
            </Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Date Pickers */}
          <View style={tailwind`mt-8 mx-5`}>
            <View style={tailwind`flex-row justify-between`}>
              {/* Start Date */}
              <TouchableOpacity
                onPress={showStartDatepicker}
                style={tailwind`w-[48%]`}
              >
                <Text style={styles.labelText}>
                  {translations[language]?.page32?.translations?.label10 ||
                    "Date From"}
                </Text>
                <View style={styles.inputContainer}>
                  <Feather name="calendar" size={18} color="#7AAFD9" />
                  <Text style={styles.inputText}>{formatDate(startDate)}</Text>
                </View>
              </TouchableOpacity>

              {/* End Date */}
              <TouchableOpacity
                onPress={showEndDatepicker}
                style={tailwind`w-[48%]`}
              >
                <Text style={styles.labelText}>
                  {translations[language]?.page32?.translations?.label11 ||
                    "Date To"}
                </Text>
                <View style={styles.inputContainer}>
                  <Feather name="calendar" size={18} color="#7AAFD9" />
                  <Text style={styles.inputText}>{formatDate(endDate)}</Text>
                </View>
              </TouchableOpacity>
            </View>

            {showStartDatePicker && (
              <DateTimePicker
                testID="startPicker"
                value={startDate ?? new Date()}
                mode={mode}
                is24Hour={true}
                display="spinner"
                themeVariant="dark"
                maximumDate={endDate}
                onChange={onStartDateChange}
              />
            )}

            {showEndDatePicker && (
              <DateTimePicker
                testID="endPicker"
                value={endDate ?? new Date()}
                mode={mode}
                is24Hour={true}
                display="spinner"
                themeVariant="dark"
                minimumDate={startDate}
                onChange={onEndDateChange}
              />
            )}
          </View>

          {/* Summary Cards */}
          <View
            style={tailwind`flex-row flex-wrap justify-center items-center mt-10 mb-20`}
          >
            {loading ? (
              <ActivityIndicator
                size="large"
                color="#00BFFF"
                style={tailwind`m-10`}
              />
            ) : (
              <>
                {[
                  {
                    title:
                      translations[language]?.page34?.translations?.label1 ||
                      "Total Booked",
                    value: summaryData?.total ?? 0,
                    status: "all",
                  },
                  {
                    title:
                      translations[language]?.page34?.translations?.label2 ||
                      "Total Delivered",
                    value:
                      (summaryData?.completed ?? 0) +
                      (summaryData?.confirmed ?? 0) +
                      (summaryData?.rejected ?? 0),
                    status: ["completed", "confirmed", "rejected"],
                  },
                  {
                    title:
                      translations[language]?.page34?.translations?.label3 ||
                      "Total Confirmed",
                    value: summaryData?.confirmed ?? 0,
                    status: ["confirmed"],
                  },
                  {
                    title:
                      translations[language]?.page34?.translations?.label5 ||
                      "Total Rejected",
                    value: summaryData?.rejected ?? 0,
                    status: ["rejected"],
                  },
                  {
                    title:
                      translations[language]?.page34?.translations?.label4 ||
                      "Total Cancelled",
                    value: summaryData?.cancelled ?? 0,
                    status: ["cancelled"],
                  },
                ].map((item, index) => (
                  <Pressable
                    key={index}
                    style={[styles.card, { width: index == 4 ? "82%" : "40%" }]}
                    onPress={() => {
                      navigation.navigate("SummaryDetailsScreen", {
                        id: index,
                        statusParam: item.status,
                        startDate: startDate.toISOString(),
                        endDate: endDate.toISOString(),
                      });
                    }}
                  >
                    <LinearGradient
                      colors={["#07345C", "#0E2A4D"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.cardInner}
                    >
                      {/* Grouping Title and Value */}
                      <View style={{ alignItems: "center" }}>
                        <Text style={styles.cardTitle}>{item.title}</Text>
                        <Text style={styles.cardValue}>{item.value}</Text>
                      </View>

                      {/* View Details as a "Footer" action */}
                      <Text style={styles.cardTxt}>
                        {translations[language]?.page34?.translations?.label6 ||
                          "View Details6"}{" "}
                        →
                      </Text>
                    </LinearGradient>
                  </Pressable>
                ))}
              </>
            )}
          </View>
        </ScrollView>
      </LinearGradient>

      <Nav />
    </View>
  );
};

export default SummaryScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#001A3D" },
  gradient: { flex: 1 },
  iconContainer: {
    backgroundColor: "#1D3C65",
    padding: 8,
    borderRadius: 10,
  },
  titleText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  labelText: {
    color: "#A9C7E3",
    marginBottom: 8,
    fontSize: 13,
  },
  inputContainer: {
    backgroundColor: "#062748",
    borderColor: "#0E6AAD",
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  inputText: {
    color: "white",
    marginLeft: 8,
    fontSize: 14,
  },
  card: {
    width: "40%",
    height: 130,
    margin: 8,
    borderRadius: 16,
    shadowColor: "#00BFFF",
    // shadowOpacity: 0.15,
    // shadowOffset: { width: 0, height: 3 },
    // shadowRadius: 6,
    // elevation: 5,
  },

  cardInner: {
    flex: 1,
    borderRadius: 16,
    padding: 15,
    alignItems: "center",
    justifyContent: "space-between", // Pushes content to top/bottom
  },
  cardTxt: {
    color: "#00BFFF", // Brighter blue to highlight it's a link
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 5,
    // textTransform: "uppercase",
  },
  cardTitle: {
    color: "#A9C7E3",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    textTransform: "uppercase", // Makes the label look more like a header
    letterSpacing: 0.5,
  },
  cardValue: {
    color: "white",
    fontSize: 32, // Slightly smaller to ensure it doesn't overflow on small cards
    fontWeight: "800",
    marginVertical: 4,
  },
  // cardTxt: {
  //   color: "#00BFFF", // Use your brand blue to make it look interactive
  //   fontSize: 10,
  //   fontWeight: "700",
  //   textAlign: "center",
  //   backgroundColor: "rgba(0, 191, 255, 0.1)", // Light tint background
  //   paddingVertical: 4,
  //   paddingHorizontal: 10,
  //   borderRadius: 20,
  //   overflow: "hidden",
  // },
});
