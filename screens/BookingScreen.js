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
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import tailwind from "twrnc";
import Nav from "../components/Nav";
import SessionCard from "../components/SessionCard";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { LanguageContext } from "../context/LanguageContext";
import { useDispatch, useSelector } from "react-redux";
import { setApiCall } from "../slices/navSlice";
import { API_BASE_URL } from "../env.json";

const BookingScreen = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);
  const apiCall = useSelector((state) => state.login.apiCall);
  const dispatch = useDispatch();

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

  const formatDate = (date) => date.toISOString().split("T")[0];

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
    setShowEndDatePicker(false);
    setShowStartDatePicker(true);
  };

  const showEndDatepicker = () => {
    setMode("date");
    setShowStartDatePicker(false);
    setShowEndDatePicker(true);
  };

  const fetchSessionData = async (loadMore = false) => {
    if (loadMore) {
      setLoadingMore(true);
    } else {
      setSessionData([]);
      setLoading(true);
      setPage(1);
      setHasMore(true);
    }

    try {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        const limit = 10;
        const nextPage = loadMore ? page + 1 : 1;
        const url = `${API_BASE_URL}service-provider/sessions?date=${formatDate(startDate)}&end_date=${formatDate(endDate)}&page=${nextPage}&per_page=${limit}`;
        console.log("Fetching:", url);
        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (data.status === "ok") {
          const sessions = data.data.data || data.data;
          console.log("Fetched sessions:", sessions.length);
          const pagination = data.data;

          if (loadMore) {
            setSessionData((prev) => [...prev, ...sessions]);
            setPage(nextPage);
          } else {
            setSessionData(sessions);
          }

          // Check if more pages exist
          const hasMorePages =
            pagination.last_page && nextPage < pagination.last_page;
          setHasMore(hasMorePages);
        }
      }
    } catch (error) {
      console.error("Error fetching sessions:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSessionData();
  }, [endDate, startDate, sessionStatus, apiCall]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchSessionData();
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#114567", "#001A3D"]} style={styles.gradient}>
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#00BFFF"]}
              tintColor="#00BFFF"
              progressBackgroundColor="#001F3F"
            />
          }
        >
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

          {loading ? (
            <ActivityIndicator
              size="large"
              color="white"
              style={tailwind`mt-10`}
            />
          ) : sessionData && sessionData.length > 0 ? (
            sessionData.map((session, index) => (
              <SessionCard
                key={index}
                sessionData={session}
                sessionStatus={session.status}
                setSessionStatus={setSessionStatus}
              />
            ))
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No sessions available</Text>
            </View>
          )}

          {!loading && hasMore && (
            <TouchableOpacity
              onPress={() => fetchSessionData(true)}
              disabled={loadingMore}
              style={styles.loadMoreButton}
            >
              {loadingMore ? (
                <ActivityIndicator color="#00BFFF" size="small" />
              ) : (
                <Text style={styles.loadMoreText}>Load More</Text>
              )}
            </TouchableOpacity>
          )}

          <View style={{ height: 120 }} />
        </ScrollView>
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
