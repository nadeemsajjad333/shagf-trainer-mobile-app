import React, { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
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
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import tailwind from "twrnc";
import { LanguageContext } from "../context/LanguageContext";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../env.json";
import Nav from "../components/Nav";
import DateTimePicker from "@react-native-community/datetimepicker";

const { width } = Dimensions.get("window");

export const TeamDetails = () => {
  const { language, translations } = useContext(LanguageContext);
  const navigation = useNavigation();
  const [teamMembers, setTeamMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [mode, setMode] = useState("date");
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [saveID, setSaveID] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const formatDate = (date) =>
    date ? date?.toISOString().split("T")[0] : null;

  const fetchTeam = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        const res = await fetch(
          `${API_BASE_URL}service-provider/team-member?date=${formatDate(
            startDate
          )}&end_date=${formatDate(endDate)}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const data = await res.json();
        // console.log("data126 : ",data.status === "ok");
        setTeamMembers(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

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
    setShowStartDatePicker(true);
  };

  const showEndDatepicker = () => {
    setMode("date");
    setShowEndDatePicker(true);
  };

  const fetchReport = async (id) => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("token");
      const res = await fetch(
        `${API_BASE_URL}service-provider/singlereportview/${id}?date=${formatDate(
          startDate
        )}&end_date=${formatDate(endDate)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      if (data.status === "ok") setSummaryData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  const handleSelect = (member) => {
    setSelectedMember(member);
    fetchReport(member.follower_id);
  };

  useEffect(() => {
    if (saveID?.follower_id) {
      handleSelect(saveID);
    }
  }, [saveID, startDate, endDate]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTeam();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#0A2740", "#001A3D"]} style={styles.gradient}>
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
            style={tailwind`flex-row justify-between items-center px-5 pt-12`}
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
                "Team Details"}
            </Text>
            <View style={{ width: 40 }} />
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
                  editable={false}
                />
              </TouchableOpacity>
            </View>

            {showStartDatePicker && (
              <DateTimePicker
                testID="dateTimePickerStart"
                value={startDate ?? new Date()}
                mode={mode}
                display="default"
                onChange={onStartDateChange}
              />
            )}
            {showEndDatePicker && (
              <DateTimePicker
                testID="dateTimePickerEnd"
                value={endDate ?? new Date()}
                mode={mode}
                display="default"
                onChange={onEndDateChange}
              />
            )}
          </View>

          {/* Team Member List */}
          <Text
            style={[styles.sectionTitle, { marginBottom: 20, marginLeft: 20 }]}
          >
            Select a Team Member
          </Text>

          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={teamMembers}
            keyExtractor={(item) => item.follower_id.toString()}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            renderItem={({ item }) => {
              const profile = item?.follower?.service_provider_profile;
              const isSelected =
                selectedMember?.follower_id === item.follower_id;

              return (
                <TouchableOpacity
                  onPress={() => {
                    setSaveID(item);
                    // handleSelect(item)
                  }}
                  style={[
                    styles.memberCard,
                    isSelected && styles.memberCardActive,
                  ]}
                >
                  <Image
                    source={{
                      uri: `https://dev-api.shagfapp.com/${profile?.photo}`,
                    }}
                    style={styles.avatar}
                  />
                  <Text style={styles.memberName}>{profile?.name}</Text>
                  <Text style={styles.memberCategory}>
                    {profile?.category?.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />

          {/* Summary Section */}
          {loading && (
            <ActivityIndicator color="#00BFFF" style={{ marginTop: 40 }} />
          )}
          {summaryData && !loading && (
            <Animated.View
              entering={FadeIn.duration(400)}
              exiting={FadeOut.duration(300)}
              style={tailwind`px-5 mt-8`}
            >
              {/* Stats Cards */}
              <View style={tailwind`flex-row justify-between`}>
                {[
                  { label: "Packages", value: summaryData.total_packages },
                  { label: "Sessions", value: summaryData.sessions?.length },
                  { label: "Clients", value: summaryData.total_customers },
                ].map((stat, i) => (
                  <LinearGradient
                    key={i}
                    colors={["#053F74", "#001C44"]}
                    style={styles.statCard}
                  >
                    <Text style={styles.statValue}>{stat.value || 0}</Text>
                    <Text style={styles.statLabel}>{stat.label}</Text>
                  </LinearGradient>
                ))}
              </View>

              {/* Packages */}
              <Text style={styles.sectionTitle}>Packages</Text>

              <FlatList
                data={summaryData.orders || []}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ paddingBottom: 20 }}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>No packages found.</Text>
                }
                renderItem={({ item }) => {
                  const pkg = item.orderitems[0] || {};

                  const isCompleted =
                    item.status?.toLowerCase() === "completed" ||
                    item.is_completed === true;

                  return (
                    <View style={styles.packageCard}>
                      {/* Package Image */}
                      {pkg.image && (
                        <Image
                          source={{
                            uri: `https://dev-api.shagfapp.com/${pkg.image}`,
                          }}
                          style={styles.packageImage}
                          resizeMode="cover"
                        />
                      )}

                      <View style={{ flex: 1, marginLeft: 10 }}>
                        {/* Title */}
                        <Text style={styles.packageTitle}>
                          {pkg.item_name || "Untitled Package"}
                        </Text>

                        {/* Price + Payment */}
                        <Text style={styles.packageMeta}>
                          {item.payment_option || "N/A"} — {item.total_price}{" "}
                          SAR
                        </Text>

                        {/* Status */}
                        <Text
                          style={
                            isCompleted
                              ? styles.packageStatusDone
                              : styles.packageStatusPending
                          }
                        >
                          {isCompleted ? "✅ Completed" : "🕒 In Progress"}
                        </Text>

                        {/* Expiry */}
                        <Text style={styles.packageDate}>
                          Expiry: {item.expiry_date || "—"}
                        </Text>

                        {/* Sessions */}
                        {pkg.sessions && pkg.sessions.length > 0 && (
                          <View style={{ marginTop: 6 }}>
                            <Text style={styles.sessionTitle}>
                              Included Sessions:
                            </Text>
                            {pkg.sessions.map((session, i) => (
                              <Text key={i} style={styles.sessionItem}>
                                • {session.name || "Unnamed"} (
                                {session.duration || "N/A"})
                              </Text>
                            ))}
                          </View>
                        )}
                      </View>
                    </View>
                  );
                }}
              />

              {/* Sessions */}
              <Text style={styles.sectionTitle}>Sessions</Text>
              {summaryData.sessions?.map((session) => (
                <View key={session.id} style={styles.detailCard}>
                  <Text style={styles.packageTitle}>{session.date}</Text>
                  <Text style={styles.packageMeta}>
                    Time: {session.time} | Status: {session.status}
                  </Text>
                </View>
              ))}
            </Animated.View>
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
    color: "#A9C7E3",
    fontSize: 20,
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 12,
  },
  memberCard: {
    alignItems: "center",
    padding: 10,
    marginRight: 12,
    backgroundColor: "#062748",
    borderRadius: 16,
    width: width * 0.35,
    borderWidth: 1,
    borderColor: "transparent",
  },
  memberCardActive: {
    borderColor: "#00BFFF",
    backgroundColor: "#08345C",
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "#0E6AAD",
    marginBottom: 8,
  },
  memberName: {
    color: "white",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  memberCategory: {
    color: "#7AAFD9",
    fontSize: 12,
    textAlign: "center",
  },
  statCard: {
    width: "31%",
    borderRadius: 14,
    paddingVertical: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  statValue: {
    color: "white",
    fontSize: 20,
    fontWeight: "700",
  },
  statLabel: {
    color: "#A9C7E3",
    fontSize: 13,
  },
  detailCard: {
    backgroundColor: "#062748",
    marginVertical: 6,
    borderRadius: 14,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: "#00BFFF",
    marginHorizontal: 8,
  },
  packageTitle: {
    color: "white",
    fontWeight: "600",
    fontSize: 15,
  },
  packageMeta: {
    color: "#A9C7E3",
    fontSize: 13,
    marginTop: 3,
  },
  packageDate: {
    color: "#7AAFD9",
    fontSize: 12,
    marginTop: 3,
  },
  packageCard: {
    backgroundColor: "#062748",
    flexDirection: "row",
    marginVertical: 6,
    borderRadius: 14,
    padding: 10,
    borderLeftWidth: 3,
    borderLeftColor: "#00BFFF",
    marginHorizontal: 8,
  },
  packageImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginRight: 15,
    backgroundColor: "#0E2E4F",
  },
  packageStatusDone: {
    color: "#00FF9C",
    fontSize: 13,
    fontWeight: "500",
    marginTop: 4,
  },
  packageStatusPending: {
    color: "#FFD166",
    fontSize: 13,
    fontWeight: "500",
    marginTop: 4,
  },
  sessionTitle: {
    color: "#A9C7E3",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 6,
  },
  sessionItem: {
    color: "#7AAFD9",
    fontSize: 12,
    marginTop: 2,
  },
  emptyText: {
    color: "#7AAFD9",
    textAlign: "center",
    marginVertical: 10,
    fontSize: 14,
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

  icon: { opacity: 0.8 },
});
