import { useContext, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import tailwind from "twrnc";
import { Feather } from "@expo/vector-icons";
import Nav from "../components/Nav";
import { useNavigation } from "@react-navigation/native";
import { LanguageContext } from "../context/LanguageContext";

import moment from "moment";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BodyMeasurementInput from "../components/BodyMeasurement";
import { API_BASE_URL } from "../env.json";

const RecordFitness = ({ route }) => {
  const navigation = useNavigation();
  const { language, tr } = useContext(LanguageContext);
  const [refreshing, setRefreshing] = useState(false);
  const [loader, setloader] = useState(false);
  const { id } = route.params;

 

  const [measurementData, setMeasurementData] = useState(null);

  const handleIsSave = (m) => {
   Alert.alert(
  tr[language].alert_title,
  tr[language].alert_message,
  [
    { text: tr[language].no },
    { text: tr[language].yes, onPress: () => handleSaveMeasurements(m) },
  ]
);

  };
  const handleSaveMeasurements = async (measurements) => {
    setloader(true);
    try {
      const token = await AsyncStorage.getItem("token");

      // Format the measurements data
      const formattedData = {
        measurements: measurements
          .filter((m) => m.value.trim() !== "")
          .map((m) => ({
            bodyPart: m.label,
            bodyPartAr: m.labelAr,
            value: Number.parseFloat(m.value),
            unit: "cm",
            pointId: m.id,
          })),
        recordedAt: new Date().toISOString(),
        sessionId: details?.id || null,
      };

      const payload = {
        user_id: id,
        right_arm_circumference:measurements[0].value ?? 0,
        left_arm_circumference: measurements[1].value ?? 0,
        chest_circumference: measurements[2].value ?? 0,
        waistline: measurements[3].value ?? 0,
        abdominal_circumference: measurements[4].value ?? 0,
        hip_or_pelvis_circumference: measurements[5].value ?? 0,
        left_thigh_circumference: measurements[6].value ?? 0,
        right_thigh_circumference: measurements[7].value ?? 0,
      };
      // Save to AsyncStorage p1
      // await AsyncStorage.setItem(`body_measurements_${Date.now()}`, JSON.stringify(formattedData))

       const response = await fetch(
          `${API_BASE_URL}service-provider/customer/health-profile`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          }
        );
        const data = await response.json();
        console.log('data Saved: ',data);
        
        if (data.status == 200) {
          Alert.alert("Body Measurement Saved", data.message,[
            {text:'ok', onPress:() => navigation.goBack()}]);
        } else {
          Alert.alert("Error",data.message ?? 'Something went wrong' );
        }
        console.log(" Meeting Created1 : ", data);
        setloader(false);

      setMeasurementData(formattedData);

      Alert.alert(
        "Success",
        `${formattedData.measurements.length} measurements saved successfully!`,
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error("Error saving measurements:", error);
      Alert.alert("Error", "Failed to save measurements. Please try again.");
    } finally {
      setloader(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    setRefreshing(false);
  };

  return (
    <View>
      <LinearGradient
        colors={["#114567", "#001A3D"]}
        style={[tailwind`h-full pb-18 pt-15`, styles.gradient]}
      >
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#00BFFF"]} // Customize loading indicator color
              tintColor={"#00BFFF"} // Customize loading indicator color
              progressBackgroundColor="#001F3F" // Deep navy blue background
            />
          }
        >
          <View
            style={tailwind`ml-5 mr-5 flex-row justify-between items-center mb-6`}
          >
            <TouchableOpacity onPress={() => navigation.navigate("HomeScreen")}>
              <Feather
                name={language == "ar" ? "arrow-right" : "arrow-left"}
                size={24}
                color="white"
                style={[
                  tailwind`p-2 rounded-md`,
                  { borderColor: "#557890", backgroundColor: "#557890" },
                ]}
              />
            </TouchableOpacity>
            <View>
              <Text style={tailwind`text-white text-xl font-500`}>
                {tr[language]?.body_measurements ||
                  "Body Measurements"}
              </Text>
            </View>
            <View></View>
          </View>

          <BodyMeasurementInput onSave={handleIsSave} language={language} />
        </ScrollView>
      </LinearGradient>
      <Nav />
    </View>
  );
};

export default RecordFitness;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#041F37",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 50,
    backgroundColor: "#041F37",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    flex: 1,
    textAlign: "center",
  },
  placeholder: {
    width: 40,
  },
  mainCard: {
    // margin: 20,
    backgroundColor: "rgba(51, 185, 120, 0.1)",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(51, 185, 120, 0.3)",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
  },
  statusText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  titleSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  meetingTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginLeft: 12,
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
  },
});
