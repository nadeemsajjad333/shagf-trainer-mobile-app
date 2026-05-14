import React, { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  TextInput,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import tailwind from "twrnc";
import { LanguageContext } from "../context/LanguageContext";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../env.json";
import Nav from "../components/Nav";
import DateTimePicker from "@react-native-community/datetimepicker";
import { RoleContext } from "../context/RoleContext";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.41; // two columns with spacing

const StatCard = ({
  label,
  value,
  icon,
  gradient = ["#062748", "#0A2740"],
  onPress,
  language,
}) => {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={1}>
      <LinearGradient
        colors={gradient}
        start={[0, 0]}
        end={[1, 1]}
        style={styles.statCard}
      >
        <View style={styles.statTop}>
          <Feather name={icon} size={20} color="#E6F5FF" />
        </View>
        <Text
          style={[
            styles.statValue,
            { textAlign: language === "ar" ? "left" : "auto" },
          ]}
        >
          {value}
        </Text>
        <Text style={styles.statLabel}>{label}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const OrderItem = ({ item, translations, language }) => {
  return (
    <View style={styles.orderCard}>
      <View style={tailwind`flex-row justify-between items-start`}>
        <View style={{ flex: 1 }}>
          <Text style={styles.orderTitle}>
            {item.order_id || item.invoice || `Order #${item.id}`}
          </Text>
          <Text style={styles.orderSub}>
            {item.order_data?.payment_option
              ? item.order_data?.payment_option
              : "—"}{" "}
            •{" "}
            {item.order_data?.total_sessions
              ? `${item.order_data?.total_sessions} sessions`
              : "—"}
          </Text>
          {/* <Text numberOfLines={1} ellipsizeMode="tail" style={styles.orderAddr}>
            {item.address_other_details ||
              item.store_name ||
              translations?.[language]?.page33?.translations?.labelNoAddress1 ||
              "No address"}
          </Text> */}
        </View>
        <View style={styles.orderMeta}>
          <Text style={styles.metaNumber}>
            {(item.remaining_sessions ?? item.remaining_sessions === 0)
              ? item.remaining_sessions
              : (item.total_sessions ?? "—")}
          </Text>
          <Text style={styles.metaLabel}>
            {translations?.[language]?.page33?.translations?.labelRemaining ||
              "Remaining"}
          </Text>
        </View>
      </View>
    </View>
  );
};

export const PackagesDetails = () => {
  const { language, translations } = useContext(LanguageContext);
  const navigation = useNavigation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [mode, setMode] = useState("date");

  const { role } = useContext(RoleContext);

  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(() => {
    const next30 = new Date();
    next30.setDate(next30.getDate() + 30);
    return next30;
  });

  const formatDate = (date) =>
    date ? date?.toISOString().split("T")[0] : null;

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

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        const endpoint =
          role === "teacher"
            ? "teacher/client-detail-teacher"
            : "service-provider/client-detail";

        console.log("endpoint for fetching summary: ", endpoint);
        const res = await fetch(
          `${API_BASE_URL}${endpoint}?date=${formatDate(
            startDate,
          )}&end_date=${formatDate(endDate)}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        console.log("fetch summary response status: ", res.status);
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("fetchSummary error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, [startDate, endDate]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchSummary();
    setRefreshing(false);
  };

  // safe getters fallback
  const safe = (k) => (data && data[k] !== undefined ? data[k] : "—");

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#114567", "#001A3D"]} style={styles.gradient}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#00BFFF"]}
              tintColor={"#00BFFF"}
            />
          }
        >
          {/* Header */}
          <View
            style={tailwind`flex-row justify-between items-center px-5 pt-16`}
          >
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
                "Complete Profile Details"}
            </Text>

            <View style={{ width: 40 }} />
          </View>

          {/* Filter Card */}
          <View style={styles.filterCard}>
            <Text style={[styles.sectionTitle, { marginBottom: 14 }]}>
              {translations[language]?.page33?.translations?.label6 ||
                "Filter by Date"}
            </Text>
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
                  placeholder="To Date"
                  placeholderTextColor="#8BA6C0"
                  value={formatDate(endDate)}
                  onPress={showEndDatepicker}
                  editable={false}
                />
              </TouchableOpacity>
            </View>

            {showStartDatePicker && (
              <View style={styles.pickerWrapper}>
                <DateTimePicker
                  testID="dateTimePickerStart"
                  value={startDate ?? new Date()}
                  mode={mode}
                  display="spinner"
                  themeVariant="dark"
                  onChange={onStartDateChange}
                  style={styles.pickerStyle}
                />
              </View>
            )}

            {showEndDatePicker && (
              <DateTimePicker
                testID="dateTimePickerEnd"
                value={endDate ?? new Date()}
                mode={mode}
                display="spinner"
                themeVariant="dark"
                style={styles.pickerStyle}
                onChange={onEndDateChange}
              />
            )}
          </View>

          {/* Loading */}
          {loading && (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="large" color="#00BFFF" />
            </View>
          )}

          {/* Content */}
          {!loading && data && (
            <View style={tailwind`px-5 pb-28`}>
              {/* Top summary row */}
              <Text style={styles.sectionTitle}>
                {translations[language]?.page33?.translations?.label23 ||
                  "Overview"}
              </Text>

              <View style={styles.grid}>
                <StatCard
                  label={
                    translations[language]?.page33?.translations
                      ?.labelTotalCustomers || "Total Customers"
                  }
                  value={safe("total_customers")}
                  icon="users"
                  onPress={() => {
                    navigation.navigate("ProfileDetailScreen", {
                      type: "all_customers",
                    });
                  }}
                  language={language}
                />
                <StatCard
                  label={
                    translations[language]?.page33?.translations
                      ?.labelActiveCustomers || "Active Customers"
                  }
                  value={safe("active_customers")}
                  icon="user-check"
                  gradient={["#063D2A", "#0A5A3F"]}
                  onPress={() => {
                    navigation.navigate("ProfileDetailScreen", {
                      type: "active_customers",
                    });
                  }}
                  language={language}
                />

                <StatCard
                  label={
                    translations[language]?.page33?.translations
                      ?.labelInactiveCustomers || "Inactive Customers"
                  }
                  value={safe("inactive_customers")}
                  icon="user-x"
                  gradient={["#4C1D1D", "#7F2A2A"]}
                  onPress={() => {
                    navigation.navigate("ProfileDetailScreen", {
                      type: "inactive_customers",
                    });
                  }}
                  language={language}
                />
                <StatCard
                  label={
                    translations[language]?.page33?.translations
                      ?.labelTotalPackages || "Total Packages"
                  }
                  value={safe("total_packages")}
                  icon="box"
                  onPress={() => {
                    navigation.navigate("ProfileDetailScreen", {
                      type: "total_packages",
                    });
                  }}
                  language={language}
                />
                <StatCard
                  label={
                    translations[language]?.page33?.translations
                      ?.labelRemainingSessions || "Remaining Sessions"
                  }
                  value={safe("remaining_sessions")}
                  icon="repeat"
                  gradient={["#3B2E6B", "#1F2A6B"]}
                  onPress={() => {
                    navigation.navigate("ProfileDetailScreen", {
                      type: "remaining_sessions",
                    });
                  }}
                  language={language}
                />
              </View>

              {/* Sessions & packages row */}
              <Text style={styles.sectionTitle}>
                {translations[language]?.page33?.translations?.labelSessions ||
                  "Sessions"}
              </Text>

              <View style={tailwind`flex-row justify-between mt-2`}>
                <View style={styles.smallStat}>
                  <Text style={styles.smallStatNum}>
                    {safe("scheduled_sessions")}
                  </Text>
                  <Text style={styles.smallStatLabel}>
                    {" "}
                    {translations[language]?.page33?.translations
                      ?.labelScheduled || "Scheduled"}
                  </Text>
                </View>
                <View style={styles.smallStat}>
                  <Text style={styles.smallStatNum}>
                    {safe("confirmed_sessions")}
                  </Text>
                  <Text style={styles.smallStatLabel}>
                    {" "}
                    {translations[language]?.page33?.translations
                      ?.labelConfirmed || "Confirmed"}
                  </Text>
                </View>
                <View style={styles.smallStat}>
                  <Text style={styles.smallStatNum}>
                    {safe("completed_sessions")}
                  </Text>
                  <Text style={styles.smallStatLabel}>
                    {" "}
                    {translations[language]?.page33?.translations
                      ?.labelCompleted || "Completed"}
                  </Text>
                </View>
                <View style={styles.smallStat}>
                  <Text style={styles.smallStatNum}>
                    {safe("cancelled_sessions")}
                  </Text>
                  <Text style={styles.smallStatLabel}>
                    {" "}
                    {translations[language]?.page33?.translations
                      ?.labelCancelled || "Cancelled"}
                  </Text>
                </View>
              </View>

              {/* Packages row */}
              <Text style={styles.sectionTitle}>
                {" "}
                {translations[language]?.page33?.translations?.label7 ||
                  "Packages"}
              </Text>
              <View style={tailwind`flex-row justify-between mt-2`}>
                <View style={styles.smallStat}>
                  <Text style={styles.smallStatNum}>
                    {safe("active_packages")}
                  </Text>
                  <Text style={styles.smallStatLabel}>
                    {" "}
                    {translations[language]?.page33?.translations
                      ?.labelActive || "Active"}
                  </Text>
                </View>
                <View style={styles.smallStat}>
                  <Text style={styles.smallStatNum}>
                    {safe("inactive_packages")}
                  </Text>
                  <Text style={styles.smallStatLabel}>
                    {" "}
                    {translations[language]?.page33?.translations
                      ?.labelInactive || "Inactive"}
                  </Text>
                </View>
                <View style={styles.smallStat}>
                  <Text style={styles.smallStatNum}>
                    {safe("paid_packages")}
                  </Text>
                  <Text style={styles.smallStatLabel}>
                    {" "}
                    {translations[language]?.page33?.translations?.labelPaid ||
                      "Paid"}
                  </Text>
                </View>
                <View style={styles.smallStat}>
                  <Text style={styles.smallStatNum}>
                    {safe("free_packages")}
                  </Text>
                  <Text style={styles.smallStatLabel}>
                    {" "}
                    {translations[language]?.page33?.translations?.labelFree ||
                      "Free"}
                  </Text>
                </View>
              </View>

              {/* Orders list */}
              <Text style={[styles.sectionTitle, { marginTop: 18 }]}>
                {translations[language]?.page33?.translations?.labelOrders ||
                  "Orders"}
              </Text>

              {Array.isArray(data.orders) && data.orders.length > 0 ? (
                <FlatList
                  data={data.orders}
                  keyExtractor={(item, index) => `${item.id || index}`}
                  renderItem={({ item }) => (
                    <OrderItem
                      item={item}
                      translations={translations}
                      language={language}
                    />
                  )}
                  scrollEnabled={false} // FlatList inside ScrollView; make it expand
                />
              ) : (
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>
                    {translations[language]?.page33?.translations
                      ?.labelNoOrders || "No orders found"}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Error / empty */}
          {!loading && !data && (
            <View style={styles.loadingWrap}>
              <Text style={styles.emptyText}>No data available</Text>
            </View>
          )}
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
  sectionTitle: {
    color: "#E6F5FF",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 8,
  },

  loadingWrap: {
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  // #0A2740", "#001A3D
  pickerWrapper: {
    backgroundColor: "#082848", // ✅ Primary background
    borderWidth: 2,
    marginTop: 20,
    borderColor: "#0056b3", // Slightly darker border
    borderRadius: 12,
    padding: 8,
    overflow: "hidden",
    alignSelf: "center",
  },

  pickerStyle: {
    width: 330,
    height: 220,
  },

  filterCard: {
    margin: 20,
    paddingHorizontal: 15,
    paddingBottom: 14,
    backgroundColor: "#082848",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#0E6AAD",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },

  // stat card (big)
  statCard: {
    width: CARD_WIDTH,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    marginRight: width * 0.03,
    minHeight: 110,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.03)",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  statTop: {
    position: "absolute",
    top: 12,
    right: 12,
    opacity: 0.95,
  },
  statValue: {
    color: "#E6F5FF",
    fontSize: 28,
    fontWeight: "800",
    marginTop: 6,
  },
  statLabel: {
    color: "#BFD9EE",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 6,
  },

  grid: {
    marginTop: 6,
    marginBottom: 6,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  // small stat
  smallStat: {
    backgroundColor: "#062748",
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
    width: (width - 40) / 4 - 6,
    borderWidth: 1,
    borderColor: "transparent",
  },
  smallStatNum: {
    color: "#E6F5FF",
    fontWeight: "700",
    fontSize: 16,
  },
  smallStatLabel: {
    color: "#A9C7E3",
    fontSize: 10,
    marginTop: 4,
  },

  // orders
  orderCard: {
    backgroundColor: "#062748",
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.03)",
  },
  orderTitle: {
    color: "#E6F5FF",
    fontSize: 14,
    fontWeight: "700",
  },
  orderSub: {
    color: "#BFD9EE",
    fontSize: 12,
    marginTop: 6,
  },
  orderAddr: {
    color: "#97B7D6",
    fontSize: 12,
    marginTop: 8,
  },
  orderMeta: {
    alignItems: "center",
    marginLeft: 12,
    justifyContent: "center",
  },
  metaNumber: {
    color: "#00E6A8",
    fontWeight: "800",
    fontSize: 18,
  },
  metaLabel: {
    color: "#A9C7E3",
    fontSize: 11,
  },
  empty: {
    padding: 24,
    alignItems: "center",
  },
  emptyText: {
    color: "#9DB9D9",
    fontSize: 13,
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
    flex: 0.46,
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
});
