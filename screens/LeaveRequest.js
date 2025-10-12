import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  FlatList,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { LanguageContext } from "../context/LanguageContext";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import CustomDropdown from "../components/CustomDropDown";

export const LeaveRequest = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);

  const [type, setType] = useState("");
  const [reason, setReason] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [leaveTypes, setLeaveTypes] = useState(false);

  const fetchLeaves = async () => {
    const storedToken = await AsyncStorage.getItem("token");

    try {
      setLoading(true);
      const response = await fetch(
        "https://dev-api.shagfapp.com/api/service-provider/employee-viewrequest",
        {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        }
      );
      const json = await response?.json();
      console.log("leaves : ",json);
      
      if (Array.isArray(json.data)) {
        setLeaves(json.data);
      } else {
        setLeaves([json]);
      }
    } catch (error) {
      console.error("Error fetching leaves:", error);
    } finally {
      setLoading(false);
    }
  };
// console.log("leaves : ",leaves);

  const fetchLeaveTypes = async () => {
    const storedToken = await AsyncStorage.getItem("token");

    try {
      setLoading(true);
      const response = await fetch(
        "https://dev-api.shagfapp.com/api/service-provider/viewleavetype",
        {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        }
      );
      const json = await response?.json();
      // console.log("logged123: ", json);

      if (Array.isArray(json.data)) {
        setLeaveTypes(json.data);
      } else {
        setLeaveTypes([json]);
      }
    } catch (error) {
      console.error("Error fetching leaves:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
    fetchLeaveTypes();
  }, []);
  

  // ✅ Submit leave request
  
  const submitLeave = async () => {
    if (!type || !startDate || !endDate || !reason) {
      Alert.alert("Validation", "Please fill all fields");
      return;
    }
    const storedToken = await AsyncStorage.getItem("token");

    try {
      setLoading(true);
      const res = await fetch(
        "https://dev-api.shagfapp.com/api/service-provider/employee-request",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${storedToken}`,
          },
          body: JSON.stringify({
            type:leaveTypes.find((item) => item.id === type).name,
            start_date: startDate,
            end_date: endDate,
            reason,
          }),
        }
      );
      const data = await res.json();
      console.log("leave success : ", data);

      if (res.ok) {
        Alert.alert("Success", "Leave request submitted successfully");
        fetchLeaves();
        setType("");
        setReason("");
        setStartDate("");
        setEndDate("");
      } else {
        Alert.alert("Error", data.message || "Failed to submit leave");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return { color: "#2ecc71", fontWeight: "800" };
      case "rejected":
        return { color: "#e74c3c", fontWeight: "600" };
      default:
        return { color: "#f1c40f", fontWeight: "600" };
    }
  };

  const renderLeaveCard = ({ item }) => (
    <LinearGradient
      colors={["#1C496B", "#001A3D"]}
      style={styles.card}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.cardRow}>
        <Text style={styles.cardTitle}>{item.type?.toUpperCase()} Leave</Text>
        <Text style={[styles.statusBadge, getStatusStyle(item.status)]}>
          {item.status}
        </Text>
      </View>
      <Text style={styles.cardText}>From: {item.start_date}</Text>
      <Text style={styles.cardText}>To: {item.end_date}</Text>
      <Text style={styles.cardText}>Days: {item.leave_days}</Text>
      <Text style={styles.cardReason}>Reason: {item.reason}</Text>
    </LinearGradient>
  );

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
              size={22}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            {translations[language]?.page30?.translations?.title123 ||
              "Leave Request"}
          </Text>

          <View style={{ width: 30 }} />
        </View>

        {/* Apply Leave Form */}
        <ScrollView style={styles.formContainer}>
          {/* <TextInput
            style={styles.input}
            placeholder="Leave Type (e.g. sick/annual)"
            placeholderTextColor="#aaa"
            value={type}
            onChangeText={setType}
          /> */}
          {leaveTypes.length > 0 && (
            <CustomDropdown
              label="Leave Type"
              placeholder="Select Leave Type"
              data={leaveTypes} // Array from API, e.g. [{id: 1, name: "Sick Leave"}, ...]
              selectedValue={leaveTypes.find((item) => item.id === type)}
              onSelect={(item) => setType(item.id)}
            />
          )}

          <TouchableOpacity
            style={styles.input}
            onPress={() => setShowStartPicker(true)}
          >
            <Text style={{ color: startDate ? "#fff" : "#aaa" }}>
              {startDate || "Select Start Date"}
            </Text>
          </TouchableOpacity>
          {showStartPicker && (
            <DateTimePicker
              value={startDate ? new Date(startDate) : new Date()}
              mode="date"
              display="spinner"
              onChange={(e, date) => {
                setShowStartPicker(false);
                if (date) setStartDate(date.toISOString().split("T")[0]);
              }}
            />
          )}

          <TouchableOpacity
            style={styles.input}
            onPress={() => setShowEndPicker(true)}
          >
            <Text style={{ color: endDate ? "#fff" : "#aaa" }}>
              {endDate || "Select End Date"}
            </Text>
          </TouchableOpacity>
          {showEndPicker && (
            <DateTimePicker
              value={endDate ? new Date(endDate) : new Date()}
              mode="date"
              display="spinner"
              onChange={(e, date) => {
                setShowEndPicker(false);
                if (date) setEndDate(date.toISOString().split("T")[0]);
              }}
            />
          )}

          <TextInput
            style={[styles.input, { height: 90, textAlignVertical: "top" }]}
            placeholder="Reason for leave"
            placeholderTextColor="#aaa"
            value={reason}
            onChangeText={setReason}
            multiline
          />

          <TouchableOpacity
            onPress={submitLeave}
            style={styles.submitButton}
            disabled={loading}
          >
            <LinearGradient
              colors={["#3CD278", "#007A52"]}
              style={styles.submitGradient}
            >
              <Text style={styles.submitText}>
                {loading ? "Submitting..." : "Submit Leave"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Leave History */}
          <Text style={styles.sectionTitle}>My Leave History</Text>

          {loading ? (
            <ActivityIndicator color="#fff" size="large" />
          ) : (
            <FlatList
              data={leaves}
              renderItem={renderLeaveCard}
              keyExtractor={(_, index) => index.toString()}
              contentContainerStyle={{ paddingBottom: 40 }}
            />
          )}
        </ScrollView>
      </LinearGradient>
    </View>
  );
};

// Modern Styles
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#001A3D" },
  gradient: { flex: 1, paddingTop: 60 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 20,
  },
  backButton: {
    backgroundColor: "#1C496B",
    padding: 8,
    borderRadius: 12,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  formContainer: {
    marginTop: 30,
    marginHorizontal: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#2A5F85",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    color: "#fff",
    backgroundColor: "#012045",
  },
  submitButton: { marginTop: 10, borderRadius: 12, overflow: "hidden" },
  submitGradient: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  submitText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  sectionTitle: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "600",
    marginVertical: 20,
  },
  card: {
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  cardRow: { flexDirection: "row", justifyContent: "space-between" },
  cardTitle: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  status: { fontWeight: "600", fontSize: 14 },
  cardText: { color: "#ccc", fontSize: 14, marginTop: 3 },
  cardReason: { color: "#fff", fontSize: 14, marginTop: 6 },
});
