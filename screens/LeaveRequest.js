import React, {
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import { API_BASE_URL } from "../env.json";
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

// Modern Styles - defined before components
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
  submitButton: {
    marginTop: 10,
    marginHorizontal: 20,
    borderRadius: 12,
    overflow: "hidden",
  },
  submitGradient: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  submitText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  sectionTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginVertical: 20,
    paddingHorizontal: 20,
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
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleContainer: { flex: 1, marginRight: 10 },
  cardTitle: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  statusBadge: { fontWeight: "600", fontSize: 14 },
  cardText: { color: "#ccc", fontSize: 14, marginTop: 3 },
  cardReason: { color: "#fff", fontSize: 14, marginTop: 6 },
  flatListContent: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  emptyText: {
    color: "#aaa",
    textAlign: "center",
    marginTop: 20,
  },
});

// FormHeader extracted as separate component to prevent re-renders
const FormHeader = React.memo(
  ({
    leaveTypes,
    type,
    setType,
    startDate,
    setStartDate,
    showStartPicker,
    setShowStartPicker,
    endDate,
    setEndDate,
    showEndPicker,
    setShowEndPicker,
    reason,
    setReason,
    submitting,
    loading,
    submitLeave,
  }) => (
    <>
      {leaveTypes.length > 0 && (
        <CustomDropdown
          label="Leave Type"
          placeholder="Select Leave Type"
          data={leaveTypes}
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
          maximumDate={endDate ? new Date(endDate) : undefined}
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
          minimumDate={startDate ? new Date(startDate) : undefined}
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
            {submitting ? "Submitting..." : "Submit Leave"}
          </Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Leave History */}
      <Text style={styles.sectionTitle}>My Leave History</Text>
    </>
  ),
);

export const LeaveRequest = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);

  const [type, setType] = useState("");
  const [reason, setReason] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [leaveTypes, setLeaveTypes] = useState([]);

  const fetchLeaves = async () => {
    const storedToken = await AsyncStorage.getItem("token");

    try {
      setLoading(true);
      const response = await fetch(
        `${API_BASE_URL}service-provider/employee-viewrequest`,
        {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        },
      );
      const json = await response?.json();
      if (Array.isArray(json.data)) {
        setLeaves(json.data);
      } else {
        setLeaves([json]);
      }
    } catch (error) {
      console.error("Error fetching employee leaves:", error);
      setLeaves([]);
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
        `${API_BASE_URL}service-provider/viewleavetype`,
        {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        },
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
  const submitLeave = useCallback(async () => {
    if (!type || !startDate || !endDate || !reason) {
      console.log("Validation failed: ", { type, startDate, endDate, reason });
      Alert.alert("Validation", "Please fill all fields");
      return;
    }
    const storedToken = await AsyncStorage.getItem("token");

    try {
      setSubmitting(true);
      const res = await fetch(
        `${API_BASE_URL}service-provider/employee-request`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${storedToken}`,
          },
          body: JSON.stringify({
            type: leaveTypes.find((item) => item.id === type).name,
            start_date: startDate,
            end_date: endDate,
            reason,
          }),
        },
      );
      const data = await res.json();
      console.log("leave success : ", data);

      console.log("Leave submission response:", { status: res.status, data });
      if (res.ok) {
        Alert.alert("Success", "Leave request submitted successfully");
        fetchLeaves();
        setType("");
        setReason("");
        setStartDate("");
        setEndDate("");
      } else {
        console.log("Leave submission failed: ", data);
        Alert.alert("Error", data.message || "Failed to submit leave");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }, [type, startDate, endDate, reason, leaveTypes]);

  const getStatusStyle = useCallback((status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return { color: "#2ecc71", fontWeight: "800" };
      case "rejected":
        return { color: "#e74c3c", fontWeight: "600" };
      default:
        return { color: "#f1c40f", fontWeight: "600" };
    }
  }, []);

  const LeaveCard = React.memo(({ item }) => (
    <LinearGradient
      colors={["#1C496B", "#001A3D"]}
      style={styles.card}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.cardRow}>
        <View style={styles.titleContainer}>
          <Text style={styles.cardTitle} numberOfLines={1} ellipsizeMode="tail">
            {item.type?.toUpperCase()} Leave
          </Text>
        </View>
        <Text style={[styles.statusBadge, getStatusStyle(item.status)]}>
          {item.status}
        </Text>
      </View>
      <Text style={styles.cardText}>From: {item.start_date}</Text>
      <Text style={styles.cardText}>To: {item.end_date}</Text>
      <Text style={styles.cardText}>Days: {item.leave_days}</Text>
      <Text style={styles.cardReason}>Reason: {item.reason}</Text>
    </LinearGradient>
  ));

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
        {/* <ScrollView style={styles.formContainer}> */}

        {/* <TextInput
            style={styles.input}
            placeholder="Leave Type (e.g. sick/annual)"
            placeholderTextColor="#aaa"
            value={type}
            onChangeText={setType}
          /> */}

        {/* {loading ? (
          <ActivityIndicator color="#fff" size="large" />
        ) : (
          <FlatList
            data={leaves}
            renderItem={renderLeaveCard}
            keyExtractor={(_, index) => index.toString()}
            contentContainerStyle={{ paddingBottom: 40 }}
          />
        )} */}

        <ScrollView
          style={styles.formContainer}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
        >
          <FormHeader
            leaveTypes={leaveTypes}
            type={type}
            setType={setType}
            startDate={startDate}
            setStartDate={setStartDate}
            showStartPicker={showStartPicker}
            setShowStartPicker={setShowStartPicker}
            endDate={endDate}
            setEndDate={setEndDate}
            showEndPicker={showEndPicker}
            setShowEndPicker={setShowEndPicker}
            reason={reason}
            setReason={setReason}
            submitting={submitting}
            loading={loading}
            submitLeave={submitLeave}
          />

          {loading ? (
            <ActivityIndicator />
          ) : (
            leaves.map((item) => <LeaveCard key={item.id} item={item} />)
          )}
        </ScrollView>

        {/* <FlatList
          data={leaves}
          renderItem={renderLeaveCard}
          keyExtractor={(item, index) => index.toString()}
          ListHeaderComponent={FormHeader}
          contentContainerStyle={styles.flatListContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            !loading && (
              <Text style={styles.emptyText}>No leave requests found</Text>
            )
          }
          ListFooterComponent={
            loading && <ActivityIndicator color="#fff" size="large" />
          }
        /> */}
        {/* </ScrollView> */}
      </LinearGradient>
    </View>
  );
};
