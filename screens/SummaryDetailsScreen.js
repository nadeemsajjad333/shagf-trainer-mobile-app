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
import { API_BASE_URL, IMAGE_BASE_URL } from "../env.json";

const SummaryDetailsScreen = ({ route }) => {
  const { id, statusParam } = route.params;
  console.log("Received ID in SummaryDetailsScreen:", id);
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);

  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(() => {
    const next30 = new Date();
    next30.setDate(next30.getDate() + 30);
    return next30;
  });
  const [loading, setLoading] = useState(true);
  const [summaryData, setSummaryData] = useState([]);
  const [mode, setMode] = useState("date");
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
      if (!storedToken) return;

      // Helper to fetch one status
      const fetchForStatus = async (status) => {
        const url = `${API_BASE_URL}service-provider/session-detail?status=${status}&date=${formatDate(startDate)}&end_date=${formatDate(endDate)}`;
        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${storedToken}` },
        });
        if (response.ok) {
          const data = await response.json();
          return data.status === "ok" ? data.data : [];
        }
        return [];
      };

      let allData = [];
      if (Array.isArray(statusParam)) {
        // Fetch for each status and combine
        const results = await Promise.all(statusParam.map(fetchForStatus));
        allData = results.flat();
      } else {
        // Single status
        const url = `${API_BASE_URL}service-provider/session-detail?status=${statusParam}&date=${formatDate(startDate)}&end_date=${formatDate(endDate)}`;
        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${storedToken}` },
        });
        if (response.ok) {
          const data = await response.json();
          allData = data.status === "ok" ? data.data : [];
        }
      }

      setSummaryData(allData);
      console.log("Total sessions fetched:", allData.length);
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

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "#9C27B0";
      case "confirmed":
        return "#4CAF50";
      case "cancelled":
        return "#F44336";
      case "rejected":
        return "#FF9800";
      case "scheduled":
        return "#2196F3";
      default:
        return "#7A7A7A";
    }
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
                "Session Details"}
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

          {/* Sessions List */}
          <View style={tailwind`mt-8 px-4 pb-28`}>
            {loading ? (
              <ActivityIndicator
                size="large"
                color="#00BFFF"
                style={tailwind`my-10`}
              />
            ) : summaryData.length === 0 ? (
              <Text style={tailwind`text-center text-gray-400 mt-10`}>
                No sessions found for this date.
              </Text>
            ) : (
              summaryData.map((item) => {
                const customer = item.customer?.userprofile || {};
                const trainer = item.service_provider_profile || {};
                const imageUri = trainer.photo
                  ? `${IMAGE_BASE_URL}/${trainer.photo}`
                  : "https://cdn-icons-png.flaticon.com/512/149/149071.png";

                return (
                  <View key={item.id} style={styles.card}>
                    <LinearGradient
                      colors={["#0F3557", "#001A3D"]}
                      style={styles.cardInner}
                    >
                      <View style={tailwind`flex-row items-center`}>
                        <Image
                          source={{ uri: imageUri }}
                          style={styles.trainerImage}
                        />
                        <View style={tailwind`ml-3 flex-1`}>
                          <Text style={styles.trainerName}>
                            {trainer.name || "Trainer"}
                          </Text>
                          <Text style={styles.dateText}>
                            📅 {item.date} | 🕒 {item.time}
                          </Text>
                          <Text style={styles.addressText}>
                            📍 {customer.address || "Address not available"}
                          </Text>
                        </View>
                      </View>

                      <View style={tailwind`flex-row justify-between mt-3`}>
                        <Text
                          style={[
                            styles.statusBadge,
                            { backgroundColor: getStatusColor(item.status) },
                          ]}
                        >
                          {item.status.toUpperCase()}
                        </Text>
                        <Text style={styles.priceText}>
                          💰 {item.order?.total_price || "0"} SAR
                        </Text>
                      </View>
                    </LinearGradient>
                  </View>
                );
              })
            )}
          </View>
        </ScrollView>
      </LinearGradient>

      <Nav />
    </View>
  );
};

export default SummaryDetailsScreen;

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
});
