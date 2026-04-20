import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import Modal from "react-native-modal";
import tailwind from "twrnc";
import { Feather } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LanguageContext } from "../context/LanguageContext";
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
import * as Location from "expo-location";
import {
  clearCurrentSession,
  setCurrentSession,
} from "../slices/sessionsSlice";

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

  const [errorMsg, setErrorMsg] = useState(null);
  const isModalVisible = useSelector(selectIsModalVisible);
  const { role } = useContext(RoleContext);
  const { location, canProceed, runLocationGate } = useLocationPermissions();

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

  // const updateSessionStatus = async () => {
  //   try {
  //     setLoading(true);
  //     const token = await AsyncStorage.getItem("token");
  //     if (!token) {
  //       throw new Error("Token not found");
  //     }
  //     if (selectedValue === "" || null) {
  //       // throw new Error('Please select session Status!');
  //       setLoading(false);
  //       Alert.alert(
  //         translations[language]?.page31?.translations?.alert3 || "Error",
  //         translations[language]?.page31?.translations?.button12 ||
  //           "Please select the session status!",
  //         [
  //           {
  //             text:
  //               translations[language]?.page31?.translations?.alert1 || "Ok",
  //             onPress: () => {},
  //           },
  //         ],
  //       );
  //       return;
  //     }

  //     const endpoint =
  //       role === "teacher"
  //         ? "teacher/update-session-status-teacher"
  //         : "service-provider/update-session-status";

  //     console.log(
  //       "calling endpoint: ",
  //       endpoint,
  //       " with sessionId: ",
  //       sessionId,
  //       " status: ",
  //       selectedValue,
  //       " language: ",
  //       language,
  //     );
  //     const response = await fetch(`${API_BASE_URL}${endpoint}`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${token}`,
  //       },
  //       body: JSON.stringify({
  //         session_id: sessionId,
  //         status: selectedValue,
  //         language: language,
  //         latlong: location,
  //       }),
  //     });

  //     console.log(
  //       "response from update status api: ",
  //       endpoint,
  //       JSON.stringify(response, null, 2),
  //     );

  //     if (!response.ok) {
  //       throw new Error("Server response not ok");
  //     }

  //     const data = await response.json();
  //     console.log(
  //       "data from update status api: ",
  //       JSON.stringify(data, null, 2),
  //     );
  //     if (data.status === "ok") {
  //       dispatch(setApiCall(selectedValue));
  //       setSessionStatus(selectedValue);

  //       // ✅ START / STOP live tracking logic
  //       if (sessionStatus === "enroute" && selectedValue !== "enroute") {
  //         // user is leaving enroute → STOP tracking
  //         dispatch(clearCurrentSession());
  //         const { stopTracking } = require("../utils/location/TrackingService");
  //         stopTracking().catch((err) => console.log("Manual stop error:", err));
  //       }

  //       if (selectedValue === "enroute") {
  //         // user is entering enroute → START tracking
  //         dispatch(
  //           setCurrentSession({
  //             id: sessionId,
  //             status: "enroute",
  //             data: sessionData,
  //           }),
  //         );

  //         const {
  //           startTracking,
  //         } = require("../utils/location/TrackingService");
  //         startTracking().catch((err) =>
  //           console.log("Manual start error:", err),
  //         );
  //       }

  //       setLoading(false);
  //       toggleModal();

  //       if (selectedValue === "completed") {
  //         updateSessionState({
  //           completedSessionId: sessionData?.id || null,
  //           productNameAr:
  //             sessionData?.order?.orderitems[0]?.product.title_ar || null,
  //           productNameEn:
  //             sessionData?.order?.orderitems[0]?.product.title || null,
  //           customerName: sessionData?.order?.name || null,
  //           date: sessionData?.date || null,
  //           time: sessionData?.time || null,
  //         });
  //         dispatch(setmodalTextOnAppStartup(false));
  //         HandleAddNotesModalVisibility();
  //       }
  //     } else {
  //       setLoading(false);
  //       Alert.alert(
  //         translations[language]?.page31?.translations?.alert3 || "Error",
  //         data.message,
  //         [
  //           {
  //             text:
  //               translations[language]?.page31?.translations?.alert1 || "Ok",
  //           },
  //         ],
  //       );
  //     }
  //   } catch (error) {
  //     console.error("Error in updateSessionStatus:", error);
  //     setLoading(false);
  //     Alert.alert("Error", error.message || "Something went wrong");
  //   }
  // };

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
        console.log("Enroute selected → Running STRICT location check");

        const result = await runLocationGate(true); // strict = true

        if (!result.success) {
          setLoading(false);
          return; // alerts already shown
        }

        finalLocation = result.location;
        console.log("Strict location check passed");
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
          const {
            startTracking,
          } = require("../utils/location/TrackingService");
          startTracking().catch(console.log);
        } else if (sessionStatus === "enroute") {
          dispatch(clearCurrentSession());
          const { stopTracking } = require("../utils/location/TrackingService");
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
      console.log("Data saved successfully!");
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
          disabled={loading}
          onPress={updateSessionStatus}
          style={[
            tailwind`px-4 py-4 rounded-md border-2 border-white m-5`,
            styles.button,
          ]}
        >
          {loading ? (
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
