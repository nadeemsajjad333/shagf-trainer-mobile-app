import React, { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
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

export const UploadCertificate = () => {
  const { language, translations } = useContext(LanguageContext);
  const navigation = useNavigation();
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summaryData, setSummaryData] = useState([]);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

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

  const formatDate = (date) => (date ? date.toISOString().split("T")[0] : null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const storedToken = await AsyncStorage.getItem("token");
      if (storedToken) {
        const response = await fetch(
          `${API_BASE_URL}service-provider/membership-detail?date=${formatDate(
            startDate
          )}&end_date=${formatDate(endDate)}`,
          //
          {
            headers: { Authorization: `Bearer ${storedToken}` },
          }
        );

        if (response.ok) {
          const data = await response.json();

          if (data.status === "ok") {
            setSummaryData(data);
          } else {
            setSummaryData([]);
            console.error("Server error:", data.message);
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
              onPress={() => navigation.goBack()}
              style={styles.iconContainer}
            >
              <Feather
                name={language === "ar" ? "arrow-right" : "arrow-left"}
                size={22}
                color="white"
              />
            </TouchableOpacity>
            <Text style={styles.titleText}>
              {translations[language]?.page33?.translations?.label22 ||
                "Membership Details"}
            </Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Date Filters */}
          <View style={tailwind`mt-8 mx-5`}>
            <View style={tailwind`flex-row justify-between`}>
              {/* Start Date */}
              <TouchableOpacity
                onPress={() => setShowStartDatePicker(true)}
                style={tailwind`w-[48%]`}
              >
                <Text style={styles.labelText}>Date From</Text>
                <View style={styles.inputContainer}>
                  <Feather name="calendar" size={18} color="#7AAFD9" />
                  <Text style={styles.inputText}>{formatDate(startDate)}</Text>
                </View>
              </TouchableOpacity>

              {/* End Date */}
              <TouchableOpacity
                onPress={() => setShowEndDatePicker(true)}
                style={tailwind`w-[48%]`}
              >
                <Text style={styles.labelText}>Date To</Text>
                <View style={styles.inputContainer}>
                  <Feather name="calendar" size={18} color="#7AAFD9" />
                  <Text style={styles.inputText}>{formatDate(endDate)}</Text>
                </View>
              </TouchableOpacity>
            </View>

            {showStartDatePicker && (
              <DateTimePicker
                value={startDate ?? new Date()}
                mode="date"
                is24Hour={true}
                display="default"
                onChange={onStartDateChange}
              />
            )}
            {showEndDatePicker && (
              <DateTimePicker
                value={endDate ?? new Date()}
                mode="date"
                is24Hour={true}
                display="default"
                onChange={onEndDateChange}
              />
            )}
          </View>

          {/* Summary Cards Section */}
          <View style={tailwind`mt-10 px-5`}>
            {loading ? (
              <ActivityIndicator
                size="large"
                color="#00BFFF"
                style={tailwind`my-10`}
              />
            ) : summaryData ? (
              <View style={tailwind`flex-row flex-wrap justify-between`}>
                {/* Total Customers */}
                <LinearGradient
                  colors={["#07345A", "#0E6AAD"]}
                  style={[styles.statCard, tailwind`mb-4 w-[48%]`]}
                >
                  <Feather name="users" size={28} color="#fff" />
                  <Text style={styles.statNumber}>
                    {summaryData.total_customers}
                  </Text>
                  <Text style={styles.statLabel}>Total Customers</Text>
                </LinearGradient>

                {/* Active Customers */}
                <LinearGradient
                  colors={["#07345A", "#0E6AAD"]}
                  style={[styles.statCard, tailwind`mb-4 w-[48%]`]}
                >
                  <Feather name="user-check" size={28} color="#00FFB3" />
                  <Text style={styles.statNumber}>
                    {summaryData.active_customers}
                  </Text>
                  <Text style={styles.statLabel}>Active Customers</Text>
                </LinearGradient>

                {/* Inactive Customers */}
                <LinearGradient
                  colors={["#4B2C5E", "#6E3CA6"]}
                  style={[styles.statCard, tailwind`mb-4 w-[48%]`]}
                >
                  <Feather name="user-x" size={28} color="#FF6B6B" />
                  <Text style={styles.statNumber}>
                    {summaryData.inactive_customers}
                  </Text>
                  <Text style={styles.statLabel}>Inactive Customers</Text>
                </LinearGradient>

                {/* Total Orders */}
                <LinearGradient
                  colors={["#1B4F72", "#2874A6"]}
                  style={[styles.statCard, tailwind`mb-4 w-[48%]`]}
                >
                  <Feather name="shopping-bag" size={28} color="#FFD166" />
                  <Text style={styles.statNumber}>
                    {summaryData.total_orders}
                  </Text>
                  <Text style={styles.statLabel}>Total Orders</Text>
                </LinearGradient>
              </View>
            ) : (
              <Text style={tailwind`text-white text-center mt-10`}>
                No summary data available.
              </Text>
            )}
          </View>
        </ScrollView>
      </LinearGradient>

      <Nav />
    </View>
  );
};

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
    borderRadius: 16,
    marginVertical: 6,
    overflow: "hidden",
    shadowColor: "#00BFFF",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 4,
  },
  cardInner: {
    padding: 14,
  },
  trainerImage: {
    width: 60,
    height: 60,
    borderRadius: 40,
    borderWidth: 1.5,
    borderColor: "#0E6AAD",
  },
  trainerName: {
    color: "white",
    fontSize: 15,
    fontWeight: "600",
  },
  dateText: {
    color: "#A9C7E3",
    fontSize: 13,
    marginTop: 3,
  },
  addressText: {
    color: "#A9C7E3",
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    color: "white",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    fontSize: 12,
    fontWeight: "bold",
  },
  priceText: {
    color: "#A9C7E3",
    fontSize: 13,
    fontWeight: "600",
  },
  statCard: {
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 10,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#00BFFF",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 8,
    elevation: 5,
  },
  statNumber: {
    color: "white",
    fontSize: 28,
    fontWeight: "700",
    marginTop: 8,
  },
  statLabel: {
    color: "#A9C7E3",
    fontSize: 13,
    marginTop: 3,
    textAlign: "center",
  },
});
