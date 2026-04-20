import React, { useContext, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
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
import { RoleContext } from "../context/RoleContext";

const SummaryDetailsScreen = ({ route }) => {
  const { id, statusParam } = route.params;
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);
  console.log(
    "here is the selected language in summary details screen: ",
    language,
  );
  const { role } = useContext(RoleContext);

  const [startDate, setStartDate] = useState(
    route.params?.startDate ? new Date(route.params.startDate) : new Date(),
  );
  const [endDate, setEndDate] = useState(
    route.params?.endDate
      ? new Date(route.params.endDate)
      : () => {
          const next30 = new Date();
          next30.setDate(next30.getDate() + 30);
          return next30;
        },
  );
  const [loading, setLoading] = useState(true);
  const [summaryData, setSummaryData] = useState([]);
  const [mode, setMode] = useState("date");
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  // Pagination states
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const loadingMoreRef = useRef(false);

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
    setShowStartDatePicker((prev) => !prev);
    setShowEndDatePicker(false);
  };

  const showEndDatepicker = () => {
    setMode("date");
    setShowEndDatePicker((prev) => !prev);
    setShowStartDatePicker(false);
  };

  const formatDate = (date) => (date ? date.toISOString().split("T")[0] : null);

  const fetchData = async (loadMore = false) => {
    if (loadMore) {
      loadingMoreRef.current = true;
      setLoadingMore(true);
    } else {
      setSummaryData([]);
      setLoading(true);
      setPage(1);
      setHasMore(true);
    }

    try {
      const storedToken = await AsyncStorage.getItem("token");
      if (!storedToken) return;

      const limit = 10;
      const nextPage = loadMore ? page + 1 : 1;

      // Build query string with multiple status[] parameters
      const params = new URLSearchParams();
      params.append("date", formatDate(startDate));
      params.append("end_date", formatDate(endDate));
      params.append("page", nextPage);
      params.append("per_page", limit);

      if (statusParam) {
        if (Array.isArray(statusParam)) {
          statusParam.forEach((status) => params.append("status[]", status));
        } else {
          params.append("status", statusParam);
        }
      }

      const endpoint =
        role === "teacher"
          ? "teacher/session-detail-teacher"
          : "service-provider/session-detail";

      const url = `${API_BASE_URL}${endpoint}?${params.toString()}`;
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${storedToken}` },
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const responseText = await response.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        // console.error("JSON Parse Error. Server response:", responseText);
        throw new Error("Invalid JSON response from server");
      }

      // console.log("Summary data response: ", JSON.stringify(data, null, 2));

      if (data.status === "ok") {
        const sessions = data.data || [];
        const pagination = data.pagination || {};

        if (loadMore) {
          setSummaryData((prev) => [...prev, ...sessions]);
          setPage(nextPage);
        } else {
          setSummaryData(sessions);
        }

        const hasMorePages = pagination.last_page
          ? nextPage < pagination.last_page
          : sessions.length === limit;
        setHasMore(hasMorePages);
      } else if (data.message === "No data found") {
        if (!loadMore) setSummaryData([]);
        setHasMore(false);
      } else {
        throw new Error(data.message || "API error");
      }
    } catch (error) {
      console.error("Error fetching summary data:", error);
      setHasMore(false);
      if (loadMore) {
        loadingMoreRef.current = false;
        setLoadingMore(false);
      }
    } finally {
      if (loadMore) {
        loadingMoreRef.current = false;
        setLoadingMore(false);
      } else {
        setLoading(false);
      }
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

  const renderItem = ({ item }) => {
    const customer = item.customer?.userprofile || {};
    const trainer =
      role === "teacher"
        ? item.teacherdetail.teacher || {}
        : item.service_provider_profile || {};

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
            <Image source={{ uri: imageUri }} style={styles.trainerImage} />
            <View style={tailwind`ml-3 flex-1`}>
              <Text style={styles.trainerName}>
                {language === "en"
                  ? trainer.name
                  : trainer.name_ar || "Trainer"}
              </Text>
              <Text style={styles.dateText}>
                📅 {item.date} | 🕒 {item.time}
              </Text>
              {/* <Text style={styles.addressText}>
                📍 {customer.address || "Address not available"}
              </Text> */}
            </View>
          </View>

          <View style={tailwind`flex-row justify-between mt-3`}>
            <View style={{ borderRadius: 8, overflow: "hidden" }}>
              <Text
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: getStatusColor(item.status),
                  },
                ]}
              >
                {item.status.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.priceText}>
              💰 {item.order?.total_price || "0"} SAR
            </Text>
          </View>
        </LinearGradient>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#0A2740", "#001A3D"]}
        style={[tailwind`h-full pt-14`, styles.gradient]}
      >
        {/* Fixed Header Section */}
        <View style={tailwind`mb-4`}>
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
              {translations[language]?.page33?.translations
                ?.labelSessionDetails || "Session Details"}
            </Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Date Filters */}
          <View style={tailwind`mt-8 mx-5`}>
            <View style={tailwind`flex-row justify-between`}>
              {/* Start Date */}
              <TouchableOpacity
                onPress={showStartDatepicker}
                style={tailwind`w-[48%]`}
              >
                <Text style={styles.labelText}>
                  {translations[language]?.page33?.translations
                    ?.labelDateFrom || "Date From"}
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
                  {translations[language]?.page33?.translations?.labelDateTo ||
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
        </View>

        <FlatList
          style={{ flex: 1 }}
          keyExtractor={(item, index) =>
            `session-${item.id ?? "no-id"}-${index}`
          }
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
          data={summaryData}
          renderItem={renderItem}
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator
                size="large"
                color="#00BFFF"
                style={tailwind`my-10`}
              />
            ) : (
              <Text style={tailwind`text-center text-gray-400 mt-10`}>
                {translations[language]?.page33?.translations
                  ?.labelNoSessionDate || "No sessions found for this date."}
              </Text>
            )
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator
                size="small"
                color="#00BFFF"
                style={{ marginVertical: 20 }}
              />
            ) : null
          }
          onEndReached={() => {
            if (!loadingMoreRef.current && hasMore && !loading) {
              fetchData(true);
            }
          }}
          onEndReachedThreshold={0.3}
          contentContainerStyle={{ paddingBottom: 120 }}
        ></FlatList>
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
    marginHorizontal: 20,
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
    marginBottom: 6,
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
