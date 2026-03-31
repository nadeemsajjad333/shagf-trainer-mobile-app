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
import tailwind from "twrnc";
import { Feather } from "@expo/vector-icons";
import Nav from "../components/Nav";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { LanguageContext } from "../context/LanguageContext";
import { API_BASE_URL } from "../env.json";
import { RoleContext } from "../context/RoleContext";

const SlotsScreen = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);
  const { role } = useContext(RoleContext);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [slotData, setSlotData] = useState(null);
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

  const showStartDatepicker = () => {
    setShowStartDatePicker(true);
    setMode("date");
  };

  const showEndDatepicker = () => {
    setShowEndDatePicker(true);
    setMode("date");
  };

  const formatDate = (date) => {
    return date.toISOString().split("T")[0];
  };

  const fetchSlotData = async () => {
    setLoading(true);
    try {
      const storedToken = await AsyncStorage.getItem("token");
      if (storedToken) {
        const endpoint =
          role === "teacher"
            ? "teacher/slots-teacher"
            : "service-provider/slots";
        const response = await fetch(
          `${API_BASE_URL}${endpoint}?date=${formatDate(startDate)}&end_date=${formatDate(endDate)}`,
          {
            headers: {
              Authorization: `Bearer ${storedToken}`,
            },
          },
        );

        if (response.ok) {
          const data = await response.json();
          if (data.status === "ok") {
            setSlotData(data.data);
          } else {
            console.error(data.message);
          }
        } else {
          console.error("Failed to fetch slot data:", response.statusText);
        }
      }
    } catch (error) {
      console.error("Error fetching slot data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSlotData();
  }, [endDate]);

  const onRefresh = async () => {
    // setRefreshing(true);
    await fetchSlotData();
  };

  return (
    <View>
      <LinearGradient
        colors={["#114567", "#001A3D"]}
        style={[tailwind`h-full pt-15`, styles.gradient]}
      >
        <View style={tailwind`ml-5 mr-5 flex-row justify-between items-center`}>
          <TouchableOpacity
            onPress={() => navigation.navigate("ProfileScreen")}
          >
            <Feather
              name={language === "ar" ? "arrow-right" : "arrow-left"}
              size={24}
              color="white"
              style={[
                tailwind`p-2 rounded-md`,
                { borderColor: "#557890", backgroundColor: "#557890" },
              ]}
            />
          </TouchableOpacity>
          <View>
            <Text style={tailwind`text-white`}>
              {translations[language]?.page33?.translations?.label3 || "Slots"}
            </Text>
          </View>
          <View></View>
        </View>

        <View style={tailwind`mt-10 ml-5 mr-5 mb-7`}>
          <View style={tailwind`flex-row justify-between w-full`}>
            <View style={tailwind`w-1/2`}>
              <View style={tailwind`flex-row`}>
                <Text style={tailwind`text-white mb-2`}>
                  {translations[language]?.page32?.translations?.label10 ||
                    "Date From"}
                </Text>
              </View>
              <TouchableOpacity
                onPress={showStartDatepicker}
                style={tailwind`h-14`}
              >
                <TextInput
                  style={[
                    tailwind`px-4 py-3 text-white rounded-md border-2`,
                    styles.input,
                    {
                      flex: 1,
                      marginRight: 5,
                      textAlign: language === "ar" ? "right" : "left",
                    },
                  ]}
                  placeholder={formatDate(startDate)}
                  placeholderTextColor="#6B7D8E"
                  editable={false}
                  pointerEvents="none"
                />
                <Feather
                  name="calendar"
                  size={24}
                  color="#6B7D8E"
                  style={tailwind`absolute right-4 top-3.5`}
                />
              </TouchableOpacity>
            </View>

            <View style={tailwind`w-1/2`}>
              <View style={tailwind`flex-row`}>
                <Text style={tailwind`text-white mb-2`}>
                  {translations[language]?.page32?.translations?.label11 ||
                    "Date To"}
                </Text>
              </View>
              <TouchableOpacity
                onPress={showEndDatepicker}
                style={tailwind`h-14`}
              >
                <TextInput
                  style={[
                    tailwind`px-4 py-3 text-white rounded-md border-2`,
                    styles.input,
                    {
                      flex: 1,
                      marginLeft: 5,
                      textAlign: language === "ar" ? "right" : "left",
                    },
                  ]}
                  placeholder={formatDate(endDate)}
                  placeholderTextColor="#6B7D8E"
                  editable={false}
                  pointerEvents="none"
                />
                <Feather
                  name="calendar"
                  size={24}
                  color="#6B7D8E"
                  style={tailwind`absolute right-4 top-3.5`}
                />
              </TouchableOpacity>
            </View>
          </View>
          {showStartDatePicker && (
            <DateTimePicker
              testID="dateTimePicker"
              value={startDate}
              mode={mode}
              is24Hour={true}
              display="default"
              onChange={onStartDateChange}
            />
          )}
          {showEndDatePicker && (
            <DateTimePicker
              testID="dateTimePicker"
              value={endDate}
              mode={mode}
              is24Hour={true}
              display="default"
              onChange={onEndDateChange}
            />
          )}
        </View>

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
          <View style={tailwind`mr-5 ml-5 mb-25`}>
            <View
              style={[
                tailwind`flex-row justify-between bg-[#557890] p-2 rounded-md`,
              ]}
            >
              <Text style={[tailwind`text-white text-center w-1/3`]}>
                {translations[language]?.page32?.translations?.label5 || "Date"}
              </Text>
              <Text style={[tailwind`text-white text-center w-1/3`]}>
                {translations[language]?.page32?.translations?.label4 || "Time"}
              </Text>
              <Text style={[tailwind`text-white text-center w-1/3`]}>
                {translations[language]?.page32?.translations?.label9 ||
                  "Status"}
              </Text>
            </View>
            {loading ? (
              <ActivityIndicator
                size="large"
                color="white"
                style={tailwind`m-10`}
              />
            ) : (
              slotData.map((timeSlot, index) => (
                <View
                  key={index}
                  style={[
                    tailwind`flex-row justify-between bg-gray-800 p-2 rounded-md`,
                  ]}
                >
                  <Text style={[tailwind`text-white text-center w-1/3`]}>
                    {timeSlot.date}
                  </Text>
                  <Text style={[tailwind`text-white text-center w-1/3`]}>
                    {timeSlot.time}
                  </Text>
                  <Text style={[tailwind`text-white text-center w-1/3`]}>
                    {timeSlot.status}
                  </Text>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </LinearGradient>
      <Nav />
    </View>
  );
};

export default SlotsScreen;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#041F37",
    width: 80,
    height: 45,
  },
});
