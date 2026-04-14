import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import tailwind from "twrnc";
import { Feather } from "@expo/vector-icons";
import SessionCard from "../components/SessionCard";
import Nav from "../components/Nav";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { LanguageContext } from "../context/LanguageContext";
import { API_BASE_URL } from "../env.json";
import { useDispatch, useSelector } from "react-redux";
import { State } from "react-native-gesture-handler";
import { setApiCall } from "../slices/navSlice";
import { RoleContext } from "../context/RoleContext";

const BookingScreen = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);
  const apiCall = useSelector((state) => state.login.apiCall);

  const { role } = useContext(RoleContext);

  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(() => {
    const next30 = new Date();
    next30.setDate(next30.getDate() + 30);
    return next30;
  });
  const [loading, setLoading] = useState(true);
  const [sessionData, setSessionData] = useState([]);
  const [mode, setMode] = useState("date");
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sessionStatus, setSessionStatus] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadingMoreRef = useRef(false);

  const formatDate = (date) => date.toISOString().split("T")[0];
  const dispatch = useDispatch();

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

  const fetchSessionData = async (loadMore = false) => {
    console.log("Fetching sessions with params:", {
      startDate: formatDate(startDate),
      endDate: formatDate(endDate),
      page: loadMore ? page + 1 : 1,
    });
    // Block concurrent load‑more calls
    if (loadMore) {
      loadingMoreRef.current = true;
      setLoadingMore(true);
    } else {
      setSessionData([]);
      setLoading(true);
      setPage(1);
      setHasMore(true);
    }

    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;

      const endpoint =
        role === "teacher"
          ? "teacher/sessions-teacher"
          : "service-provider/sessions";

      console.log("endpoint for fetching sessions: ", endpoint);

      const limit = 10;
      const nextPage = loadMore ? page + 1 : 1;
      const url = `${API_BASE_URL}${endpoint}?date=${formatDate(startDate)}&end_date=${formatDate(endDate)}&page=${nextPage}&per_page=${limit}`;

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Check if response is OK and is JSON
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const responseText = await response.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        console.error("JSON Parse Error. Server response:", responseText);
        throw new Error("Invalid JSON response from server");
      }

      if (data.status === "ok") {
        // Adjust based on your actual API structure
        const sessions = data.data.data || data.data;
        const pagination = data.pagination || {};

        console.log("Fetched sessions pagination:", pagination);
        const more =
          pagination.current_page < pagination.last_page &&
          pagination.next_page_url !== null;

        setHasMore(more);

        if (loadMore) {
          setSessionData((prev) => [...prev, ...sessions]);
          setPage(nextPage);
        } else {
          setSessionData(sessions);
        }
      } else if (data.message === "No sessions") {
        if (!loadMore) setSessionData([]);
        setHasMore(false);
      } else {
        throw new Error(data.message || "API error");
      }
    } catch (error) {
      console.error("Error fetching sessions:", error);
      // Stop all further pagination attempts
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
    fetchSessionData();
  }, [endDate, startDate, apiCall]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchSessionData();
  };

  const renderItem = useCallback(
    ({ item }) => (
      <SessionCard
        sessionData={item}
        sessionStatus={item.status}
        setSessionStatus={setSessionStatus}
      />
    ),
    [],
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#114567", "#001A3D"]} style={styles.gradient}>
        <FlatList
          data={sessionData}
          keyExtractor={(item, index) => `${item.id || index}`}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#00BFFF"]}
              tintColor="#00BFFF"
              progressBackgroundColor="#001F3F"
            />
          }
          ListHeaderComponent={
            <>
              {/* Header */}
              <View style={styles.header}>
                <TouchableOpacity
                  // onPress={() => navigation.navigate('HomeScreen')}
                  onPress={() => navigation.goBack()}
                  style={styles.backButton}
                >
                  <Feather
                    name={language === "ar" ? "arrow-right" : "arrow-left"}
                    size={22}
                    color="white"
                  />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                  {translations[language]?.page32?.translations?.title3 ||
                    "Sessions"}
                </Text>
                <View style={{ width: 32 }} />
              </View>

              {/* Filter Card */}
              <View style={styles.filterCard}>
                <Text style={styles.sectionTitle}>Filter by Date</Text>
                <View style={styles.dateRow}>
                  {/* Date From */}
                  <TouchableOpacity
                    onPress={showStartDatepicker}
                    style={styles.dateInputWrapper}
                  >
                    <Feather
                      name="calendar"
                      size={20}
                      color="#6B7D8E"
                      style={styles.icon}
                    />
                    <TextInput
                      style={styles.dateInput}
                      placeholder="From Date"
                      placeholderTextColor="#8BA6C0"
                      value={formatDate(startDate)}
                      onPress={showStartDatepicker}
                      editable={false}
                    />
                  </TouchableOpacity>

                  {/* Date To */}
                  <TouchableOpacity
                    onPress={showEndDatepicker}
                    style={[styles.dateInputWrapper]}
                  >
                    <Feather
                      name="calendar"
                      size={20}
                      color="#6B7D8E"
                      style={styles.icon}
                    />
                    <TextInput
                      style={styles.dateInput}
                      placeholder="To Date"
                      placeholderTextColor="#8BA6C0"
                      value={formatDate(endDate)}
                      editable={false}
                      onPress={showEndDatepicker}
                    />
                  </TouchableOpacity>
                </View>

                {showStartDatePicker && (
                  <DateTimePicker
                    testID="dateTimePickerStart"
                    value={startDate}
                    mode={mode}
                    display="spinner"
                    themeVariant="dark"
                    maximumDate={endDate}
                    onChange={onStartDateChange}
                  />
                )}

                {showEndDatePicker && (
                  <DateTimePicker
                    testID="dateTimePickerEnd"
                    value={endDate}
                    display="spinner"
                    themeVariant="dark"
                    mode={mode}
                    minimumDate={startDate}
                    // display="default"
                    onChange={onEndDateChange}
                  />
                )}
              </View>

              {/* Sessions Section */}
              <View style={styles.sessionHeader}>
                <Text style={styles.sessionTitle}>
                  {translations[language]?.page32?.translations?.title3 ||
                    "Sessions"}
                </Text>
              </View>
            </>
          }
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator
                size="large"
                color="#00BFFF"
                style={{ marginTop: 50 }}
              />
            ) : (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>No sessions available</Text>
              </View>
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
              fetchSessionData(true);
            }
          }}
          onEndReachedThreshold={0.3}
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        ></FlatList>
      </LinearGradient>
      <Nav />
    </View>
  );
};

export default BookingScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1, paddingTop: 55 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 20,
  },
  backButton: {
    backgroundColor: "#204A6A",
    padding: 8,
    borderRadius: 10,
  },
  headerTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  filterCard: {
    margin: 20,
    padding: 18,
    backgroundColor: "#082848",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#0E6AAD",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  sectionTitle: {
    color: "#E0F2FF",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 12,
  },
  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dateInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#041F37",
    borderWidth: 1,
    borderColor: "#0E6AAD",
    borderRadius: 12,
    flex: 0.48,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dateInput: {
    color: "#E3F2FD",
    fontSize: 15,
    marginLeft: 8,
    flex: 1,
  },
  icon: { opacity: 0.8 },
  sessionHeader: {
    marginTop: 15,
    marginHorizontal: 20,
  },
  sessionTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
  },
  emptyBox: {
    margin: 25,
    padding: 30,
    borderRadius: 16,
    backgroundColor: "#0B2A4D",
    alignItems: "center",
  },
  emptyText: {
    color: "#C0D8F0",
    fontSize: 15,
  },
  loadMoreButton: {
    backgroundColor: "#0E6AAD",
    paddingVertical: 12,
    borderRadius: 12,
    marginHorizontal: 20,
    marginVertical: 10,
    alignItems: "center",
  },
  loadMoreText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
});
