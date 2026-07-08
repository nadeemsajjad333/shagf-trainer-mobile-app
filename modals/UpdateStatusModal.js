import React, { useContext, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import tailwind from "twrnc";
import { Feather } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LanguageContext } from "../context/LanguageContext";
import * as Location from "expo-location";
import { useDispatch, useSelector } from "react-redux";
import {
  setApiCall,
  setIsModalVisible,
  setmodalTextOnAppStartup,
} from "../slices/navSlice";
import { selectIsModalVisible } from "../slices/navSlice";
import { API_BASE_URL } from "../env.json";
import Theme from "../utils/Theme";
import { RoleContext } from "../context/RoleContext";
import { useLocationPermissions } from "../context/useLocationPermissions";
import {
  clearCurrentSession,
  setCurrentSession,
} from "../slices/sessionsSlice";
import { startTracking, stopTracking } from "../utils/location/TrackingService";

const UpdateStatusModal = ({
  sessionId,
  setSessionStatus,
  tModal,
  sessionData,
  sessionStatus,
}) => {
  const { language, translations, updateSessionState } =
    useContext(LanguageContext);

  const [selectedValue, setSelectedValue] = useState("");
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const isModalVisible = useSelector(selectIsModalVisible);

  const { role } = useContext(RoleContext);
  const { location, runLocationGate } = useLocationPermissions();
  const [isLocationLoading, setIsLocationLoading] = useState(false);

  const locationPromiseRef = useRef(null);
  const locationResultRef = useRef(null);

  useEffect(() => {
    // Define the list of valid picker values
    const validValues = ["enroute", "arrived", "completed"];

    // Check if sessionStatus matches any of the picker items
    if (validValues.includes(sessionStatus)) {
      setSelectedValue(sessionStatus);
    } else {
      // Default to "enroute" if no match
      setSelectedValue("");
    }
  }, []);

  useEffect(() => {
    // If selectedValue is not "enroute", clear any stored location
    if (selectedValue !== "enroute") {
      locationPromiseRef.current = null;
      locationResultRef.current = null;
      setIsLocationLoading(false);
      return;
    }

    // If there's already a promise running, do nothing (reuse it)
    if (locationPromiseRef.current) return;

    // Start the strict location check and store the promise
    setIsLocationLoading(true);
    const promise = runLocationGate(true);
    locationPromiseRef.current = promise;

    // When it finishes, store the result and clear the promise ref
    promise
      .then((result) => {
        locationResultRef.current = result;
        locationPromiseRef.current = null;
        setIsLocationLoading(false);
      })
      .catch(() => {
        locationResultRef.current = { success: false, location: null };
        locationPromiseRef.current = null;
        setIsLocationLoading(false);
      });
  }, [selectedValue, runLocationGate]);

  // useEffect(() => {
  //   (async () => {
  //     let { status } = await Location.requestForegroundPermissionsAsync();
  //     if (status !== "granted") {
  //       setErrorMsg("Permission to access location was denied");
  //       return;
  //     }

  //     let location = await Location.getCurrentPositionAsync({});
  //     setLocation(location);
  //   })();
  // }, []);

  const toggleModal = () => {
    tModal();
  };

  const updateSessionStatus = async () => {
    if (!selectedValue) {
      Alert.alert(
        translations[language]?.page31?.translations?.alert3 || "Error",
        translations[language]?.page31?.translations?.button12 ||
          "Please select the session status!",
        [
          {
            text: translations[language]?.page31?.translations?.alert1 || "Ok",
            onPress: () => {},
          },
        ],
      );
      return;
    }

    setLoading(true);

    try {
      let finalLocation = location;

      if (selectedValue === "enroute") {
        let result;

        // 1. If there's already a running check – wait for it
        if (locationPromiseRef.current) {
          result = await locationPromiseRef.current;
        }
        // 2. Else if we have a valid cached location – use it
        else if (
          locationResultRef.current &&
          locationResultRef.current.success
        ) {
          result = locationResultRef.current;
        }
        // 3. Otherwise (no cache, or previous attempt failed) – run a fresh check
        else {
          // Clear any stale failure
          locationResultRef.current = null;
          locationPromiseRef.current = null;
          result = await runLocationGate(true);
          if (result.success) {
            locationResultRef.current = result; // cache for next time
          }
        }

        // If the check failed (permission denied, GPS off, etc.), the hook already showed an alert.
        if (!result || !result.success) {
          setLoading(false); // ensure loader is hidden
          return;
        }

        finalLocation = result.location;
      } else {
        // Light check for arrived/completed
        try {
          const fg = await Location.getForegroundPermissionsAsync();
          if (fg.status === "granted") {
            finalLocation = await Location.getCurrentPositionAsync({
              accuracy: Location.Accuracy.Balanced,
            });
          }
        } catch (e) {
          console.log("Light location failed, continuing");
        }
      }

      // API Call (same as before)
      const token = await AsyncStorage.getItem("token");
      const endpoint =
        role === "teacher"
          ? "teacher/update-session-status-teacher"
          : "service-provider/update-session-status";

      console.log("endpoint:", endpoint);
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          session_id: sessionId,
          status: selectedValue,
          language,
          latlong: finalLocation,
        }),
      });

      const data = await response.json();

      if (data.status === "ok") {
        dispatch(setApiCall(selectedValue));
        setSessionStatus(selectedValue);

        if (selectedValue === "enroute") {
          dispatch(
            setCurrentSession({
              id: sessionId,
              status: "enroute",
              data: sessionData,
            }),
          );
          startTracking().catch(console.log);
        } else if (sessionStatus === "enroute") {
          dispatch(clearCurrentSession());
          stopTracking().catch(console.log);
        }

        toggleModal();

        if (selectedValue === "completed") {
          updateSessionState({
            completedSessionId: sessionData?.id || null,
            productNameAr:
              sessionData?.order?.orderitems[0]?.product.title_ar || null,
            productNameEn:
              sessionData?.order?.orderitems[0]?.product.title || null,
            customerName: sessionData?.order?.name || null,
            date: sessionData?.date || null,
            time: sessionData?.time || null,
          });
          dispatch(setmodalTextOnAppStartup(false));

          // Small delay then show modal
          setTimeout(() => {
            HandleAddNotesModalVisibility();
          }, 350);
        }
      } else {
        Alert.alert(
          translations[language]?.page31?.translations?.alert3 || "Error",
          data.message,
          [
            {
              text:
                translations[language]?.page31?.translations?.alert1 || "Ok",
            },
          ],
        );
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // The below function saves the sessionID in async storage and if session status = completed then shows the Add Notes Modal
  let HandleAddNotesModalVisibility = async () => {
    if (isModalVisible) return;
    try {
      dispatch(setIsModalVisible(true)); //show Add Notes Modal
      await AsyncStorage.multiSet([
        ["completedSessionId", `${sessionId}`],
        [
          "productNameAr",
          `${sessionData?.order?.orderitems[0]?.product.title_ar}`,
        ],
        [
          "productNameEn",
          `${sessionData?.order?.orderitems[0]?.product.title}`,
        ],
        ["customerName", `${sessionData?.order?.name}`],
        ["date", `${sessionData?.date}`],
        ["time", `${sessionData?.time}`],
      ]);
    } catch (e) {
      console.error("Failed to save the selected value:", e);
    }
  };
  return (
    <View>
      <View style={[tailwind`p-5 rounded-t-xl`, styles.modal]}>
        <View style={tailwind`flex-row justify-between`}>
          <View></View>
          <Text style={tailwind`text-lg font-bold text-white text-center mb-4`}>
            {translations[language]?.page32?.translations?.button1 ||
              "Update Status"}
          </Text>
          <TouchableOpacity onPress={toggleModal}>
            <Feather name="x" size={24} color="#B3B3B3" />
          </TouchableOpacity>
        </View>

        <Picker
          key={sessionId}
          selectedValue={selectedValue}
          onValueChange={(itemValue, itemIndex) => setSelectedValue(itemValue)}
          style={[
            tailwind`px-4 py-3 text-white rounded-md border-2 mt-1`,
            styles.input,
            Platform.OS === "ios" && styles.iosPicker,
          ]}
          itemStyle={styles.pickerItem}
          dropdownIconColor="#fff" // Sets the color of the dropdown icon
        >
          <Picker.Item
            label={
              translations[language]?.page32?.translations?.placeholder1 ||
              "Select an option"
            }
            value=""
          />
          <Picker.Item
            value="enroute"
            label={
              translations[language]?.page32?.translations?.option1 || "Enroute"
            }
          />
          <Picker.Item
            value="arrived"
            label={
              translations[language]?.page32?.translations?.option2 || "Arrived"
            }
          />
          <Picker.Item
            value="completed"
            label={
              translations[language]?.page32?.translations?.option3 ||
              "Completed"
            }
          />
        </Picker>

        <View
          style={[
            tailwind`p-4 rounded-md mt-3 mx-4 flex-row items-start`,
            {
              backgroundColor: "rgba(7, 42, 68, 0.6)",
              borderWidth: 1,
              borderColor: "rgba(14, 106, 173, 0.4)",
              borderLeftColor: "rgba(56, 189, 248, 0.6)",
            },
          ]}
        >
          <Feather
            name="info"
            size={16}
            color="rgba(56, 189, 248, 0.7)"
            style={tailwind`mr-2 mt-1`}
          />

          <Text
            style={[
              tailwind`text-sm flex-1`,
              {
                color: "rgba(214, 234, 248, 0.95)",
                lineHeight: 18,
              },
            ]}
          >
            {selectedValue === "enroute"
              ? translations[language]?.page32?.translations?.note2 ||
                "You are now Enroute. Keep foreground and background location ON so we can accurately track the session"
              : translations[language]?.page32?.translations?.note1 ||
                "Foreground and background location must be enabled to allow tracking. This is required until you switch to Enroute status."}
          </Text>
        </View>

        <TouchableOpacity
          disabled={loading || isLocationLoading}
          onPress={updateSessionStatus}
          style={[
            tailwind`px-4 py-4 rounded-md border-2 border-white m-5`,
            styles.button,
          ]}
        >
          {loading || isLocationLoading ? (
            <ActivityIndicator size="small" color={Theme.COLORS.WHITE} />
          ) : (
            <Text style={tailwind`text-white text-center`}>
              {translations[language]?.page32?.translations?.button1 ||
                "Update Status"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default UpdateStatusModal;

const styles = StyleSheet.create({
  modal: {
    backgroundColor: "#0A3356",
  },
  input: {
    borderColor: "#0E6AAD",
    backgroundColor: "#041F37",
  },
  iosPicker: {
    color: "white",
  },
  pickerItem: {
    color: "white", // Picker item text color
  },
});
