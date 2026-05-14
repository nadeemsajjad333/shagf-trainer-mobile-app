import React, { useContext, useEffect, useState, useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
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
import { LanguageContext } from "../context/LanguageContext";
import { useNavigation, useRoute } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../env.json";
import Nav from "../components/Nav";
import DateTimePicker from "@react-native-community/datetimepicker";
import { RoleContext } from "../context/RoleContext";

const ProfileDetailScreen = () => {
  const { language, translations } = useContext(LanguageContext);
  console.log("language", language);
  const navigation = useNavigation();
  const route = useRoute();
  const { role } = useContext(RoleContext);

  const { type = "all_customers" } = route.params || {};

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(() => {
    const next30 = new Date();
    next30.setDate(next30.getDate() + 30);
    return next30;
  });

  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  const formatDate = (date) => (date ? date.toISOString().split("T")[0] : null);

  const getDaysLeft = (expiryDate) => {
    if (!expiryDate) return "—";
    const today = new Date();
    const exp = new Date(expiryDate);
    const diffTime = exp - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? `${diffDays} days` : "Expired";
  };

  const fetchMembershipDetail = async () => {
    const endpoint =
      role === "teacher"
        ? "teacher/membership-detail-teacher"
        : "service-provider/membership-detail";
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;

      const url = `${API_BASE_URL}${endpoint}?date=${formatDate(startDate)}&end_date=${formatDate(endDate)}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (json.status === "ok") {
        setData(json);
      }
    } catch (err) {
      console.error("fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembershipDetail();
  }, [startDate, endDate]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMembershipDetail();
    setRefreshing(false);
  };

  const items = useMemo(() => {
    if (!data) return [];

    switch (type) {
      case "total_packages":
      case "paid_packages":
      case "free_packages":
        const paid = data.paid_packages_detail || [];
        const free = data.free_packages_detail || [];
        let allPackages =
          type === "paid_packages"
            ? paid
            : type === "free_packages"
              ? free
              : [...paid, ...free];
        return allPackages.map((pkg) => ({
          ...pkg,
          days_left: getDaysLeft(pkg.expiry_date),
        }));

      case "remaining_sessions":
        return (data.scheduled_sessions_detail || []).map((session) => {
          const customer = session.customer || {};
          const order = session.order || {};
          return {
            ...customer,
            name: customer.userprofile?.name || "Unknown",
            mobile: customer.mobileno,
            package: order.cakepackage?.title || "—",
            remaining_sessions: order.remaining_sessions,
            expiry_date: order.expiry_date,
            session_date: session.date,
            session_time: session.time,
            days_left: getDaysLeft(order.expiry_date),
          };
        });

      case "active_customers":
      case "inactive_customers":
      default:
        const customersList =
          type === "active_customers"
            ? data.active_customers_detail || []
            : type === "inactive_customers"
              ? data.inactive_customers_detail || []
              : [
                  ...(data.active_customers_detail || []),
                  ...(data.inactive_customers_detail || []),
                ];

        return customersList;
    }
  }, [data, type]);

  const getScreenTitle = () => {
    switch (type) {
      case "total_packages":
        return (
          translations[language]?.page33?.translations?.header4 ||
          "All Packages"
        );
      case "paid_packages":
        return (
          translations[language]?.page33?.translations?.header5 ||
          "Paid Packages"
        );
      case "free_packages":
        return (
          translations[language]?.page33?.translations?.header6 ||
          "Free Packages"
        );
      case "remaining_sessions":
        return (
          translations[language]?.page33?.translations?.header7 ||
          "Scheduled Sessions"
        );
      case "active_customers":
        return (
          translations[language]?.page33?.translations?.header8 ||
          "Active Customers"
        );
      case "inactive_customers":
        return (
          translations[language]?.page33?.translations?.header9 ||
          "Inactive Customers"
        );
      default:
        return (
          translations[language]?.page33?.translations?.header10 ||
          "Customers Details"
        );
    }
  };

  const isPackageView = [
    "total_packages",
    "paid_packages",
    "free_packages",
  ].includes(type);
  const isCustomerView =
    ["active_customers", "inactive_customers", "all_customers"].includes(
      type,
    ) ||
    (!isPackageView && type !== "remaining_sessions");

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#114567", "#001A3D"]} style={styles.gradient}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 70 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#00BFFF"]}
            />
          }
        >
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
            <Text style={styles.titleText}>{getScreenTitle()}</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Date Filter */}
          <View style={styles.filterCard}>
            <Text style={styles.sectionTitle}>
              {translations[language]?.page33?.translations?.label6 ||
                "Filter by Date"}
            </Text>
            <View style={styles.dateRow}>
              <TouchableOpacity
                onPress={() => setShowStartDatePicker(true)}
                style={styles.dateInputWrapper}
              >
                <Feather name="calendar" size={20} color="#6B7D8E" />
                <Text style={styles.dateInput}>{formatDate(startDate)}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowEndDatePicker(true)}
                style={styles.dateInputWrapper}
              >
                <Feather name="calendar" size={20} color="#6B7D8E" />
                <Text style={styles.dateInput}>{formatDate(endDate)}</Text>
              </TouchableOpacity>
            </View>

            {showStartDatePicker && (
              <DateTimePicker
                value={startDate}
                mode="date"
                display="spinner"
                themeVariant="dark"
                onChange={(e, d) => {
                  setShowStartDatePicker(false);
                  if (d) setStartDate(d);
                }}
              />
            )}
            {showEndDatePicker && (
              <DateTimePicker
                value={endDate}
                mode="date"
                display="spinner"
                themeVariant="dark"
                onChange={(e, d) => {
                  setShowEndDatePicker(false);
                  if (d) setEndDate(d);
                }}
              />
            )}
          </View>

          <View style={tailwind`px-5 mt-6`}>
            <Text
              style={[
                styles.sectionTitle,
                { textAlign: language === "ar" ? "left" : "auto" },
              ]}
            >
              {isPackageView
                ? translations[language]?.page33?.translations?.label7 ||
                  "Packages"
                : type === "remaining_sessions"
                  ? translations[language]?.page33?.translations?.header2 ||
                    "Upcoming Sessions"
                  : translations[language]?.page33?.translations?.header3 ||
                    "Customers"}
            </Text>

            {loading ? (
              <ActivityIndicator
                size="large"
                color="#00BFFF"
                style={{ marginTop: 50 }}
              />
            ) : items.length > 0 ? (
              <FlatList
                data={items}
                keyExtractor={(item, index) =>
                  (item.id || item.user_id || item.order_id || index).toString()
                }
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View style={styles.customerCard}>
                    <View
                      style={[
                        tailwind`flex-row justify-between items-start`,
                        {
                          flexDirection:
                            language === "ar" ? "row-reverse" : "row",
                        },
                      ]}
                    >
                      <View style={tailwind`flex-1`}>
                        <Text
                          style={[
                            styles.customerName,
                            { textAlign: language === "ar" ? "right" : "left" },
                          ]}
                        >
                          {isPackageView
                            ? item.package_name || "Package"
                            : item.userprofile?.name || item.name || "N/A"}
                        </Text>

                        {/* Active Customer Details */}
                        {isCustomerView && (
                          <>
                            <Text style={styles.customerInfo}>
                              {item.email || item.userprofile?.email}
                            </Text>
                            <Text style={styles.customerInfo}>
                              {translations[language]?.page33?.translations
                                ?.gender || "Gender"}
                              :{" "}
                              {item.userprofile?.gender
                                ? item.userprofile.gender
                                    .charAt(0)
                                    .toUpperCase() +
                                  item.userprofile.gender.slice(1)
                                : "—"}
                            </Text>
                          </>
                        )}

                        {isPackageView && item.order_id && (
                          <Text style={styles.customerMobile}>
                            Order #{item.order_id}
                          </Text>
                        )}
                      </View>

                      {item.days_left && (
                        <View style={[styles.daysLeftContainer]}>
                          <Text style={styles.daysLeftNumber}>
                            {item.days_left}
                          </Text>
                          <Text style={styles.daysLeftLabel}>Left</Text>
                        </View>
                      )}
                    </View>

                    {item.expiry_date && (
                      <Text style={styles.expiryText}>
                        Expires: {item.expiry_date}
                      </Text>
                    )}

                    {item.session_date && (
                      <Text style={styles.sessionText}>
                        {item.session_date} • {item.session_time}
                      </Text>
                    )}
                  </View>
                )}
              />
            ) : (
              <Text style={styles.emptyText}>
                {translations[language]?.page33?.translations?.labelErr ||
                  "No Data Found"}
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
  iconContainer: { backgroundColor: "#1D3C65", padding: 8, borderRadius: 10 },
  titleText: { color: "white", fontSize: 18, fontWeight: "600" },
  sectionTitle: {
    color: "#E6F5FF",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },

  filterCard: {
    margin: 20,
    padding: 16,
    backgroundColor: "#082848",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#0E6AAD",
  },
  dateRow: { flexDirection: "row", justifyContent: "space-between" },
  dateInputWrapper: {
    flex: 0.48,
    backgroundColor: "#041F37",
    borderWidth: 1,
    borderColor: "#0E6AAD",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  dateInput: { color: "#E3F2FD", fontSize: 15, marginLeft: 10 },

  customerCard: {
    backgroundColor: "#062748",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  customerName: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  customerInfo: {
    color: "#A9C7E3",
    fontSize: 13,
    marginTop: 3,
  },
  customerMobile: {
    color: "#A9C7E3",
    fontSize: 13,
    marginTop: 4,
  },

  daysLeftContainer: {
    alignItems: "center",
    backgroundColor: "#1E3A8A",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    minWidth: 80,
  },
  daysLeftNumber: {
    color: "#60A5FA",
    fontSize: 14,
    fontWeight: "700",
  },
  daysLeftLabel: {
    color: "#BFDBFE",
    fontSize: 10,
  },

  expiryText: {
    color: "#FF9800",
    fontSize: 12, // Smaller size as requested
    marginTop: 10,
  },
  sessionText: {
    color: "#67E8F9",
    fontSize: 13,
    marginTop: 8,
  },

  emptyText: {
    color: "#9DB9D9",
    textAlign: "center",
    marginTop: 40,
    fontSize: 15,
  },
});

export default ProfileDetailScreen;
