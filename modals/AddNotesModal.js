import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  useWindowDimensions,
  Pressable,
  Image,
  Alert,
} from "react-native";
import tw from "../utils/Tw";
import { LanguageContext } from "../context/LanguageContext";
import GradientWrapper from "../components/GradientWrapper";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import moment from "moment";
import { useDispatch, useSelector } from "react-redux";
import {
  setmodalTextOnAppStartup,
  toggleModalVisibility,
} from "../slices/navSlice";
import * as Location from "expo-location";
import { API_BASE_URL } from "../env.json";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RoleContext } from "../context/RoleContext";
import Rating from "../components/Rating";

const AddNotesModal = ({ showSuccessAlert }) => {
  const { language, translations, sessionState } = useContext(LanguageContext);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState("");
  const { width } = useWindowDimensions();
  const [loader, setLoader] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [location, setLocation] = useState(null);
  const [isDisabled, setIsDisabled] = useState(false);
  const [ratings, setRatings] = useState(0)
  const modalTextOnAppStartup = useSelector(
    (state) => state.login.modalTextOnAppStartup,
  );
  const dispatch = useDispatch();
  const { role } = useContext(RoleContext);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setLocation(location);
    })();
  }, []);

  // Function to add trainer's Notes to database
  const addTrainerNotes = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      // we can replace the below line with redux variable for faster performance
      const storedSessionId = await AsyncStorage.getItem("completedSessionId");
      if (!token) {
        toggleModal();
        throw new Error("Token not found");
      }
      if (!storedSessionId) {
        toggleModal();
        throw new Error("Completed SessionId not found");
      }
      console.log("trianer notes: ", notes);
      const endpoint =
        role === "teacher"
          ? "teacher/spUpdateSessionnotesteacher"
          : "service-provider/spUpdateSessionnotes";
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          session_id: storedSessionId,
          note: notes,
          rating:ratings,
          language: language,
          latlong: location,
        }),
      });

      if (!response.ok) {
        setIsDisabled(false);
        throw new Error("Server response not ok");
      }

      const data = await response.json();
      if (data.status === "ok") {
        toggleModal(); // Close the modal
        setNotes("");
        showSuccessAlert();
        dispatch(setmodalTextOnAppStartup(false));
        removeData();
        setLoader(false);
      } else {
        Alert.alert(
          translations[language]?.page31?.translations?.alert3 || "Error",
          data.message,
          [
            {
              text:
                translations[language]?.page31?.translations?.alert1 || "Ok",
              onPress: () => {
                setLoader(false);
                setIsDisabled(false);
              },
            },
          ],
        );
      }
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
      Alert.alert("Error", error.message || "Something went wrong");
    }
  };

  // Toggle between Add notes Modal show and hide
  const toggleModal = () => {
    dispatch(toggleModalVisibility());
  };

  // On button press
  const onButtonPress = () => {
    setIsDisabled(true); // Disable the button
    setLoader(true);
    if (notes === "") {
      Alert.alert(
        translations[language]?.page32?.translations?.button7 || "Add Notes",
        translations[language]?.page32?.translations?.button12 ||
          "Please write notes about the provided session",
        [
          {
            text:
              translations[language]?.page32?.translations?.button13 || "OK",
            onPress: () => {
              setIsDisabled(false);
            },
          },
        ],
      );
      setLoader(false);
    } else {
      addTrainerNotes();
    }
  };

  let removeData = async () => {
    await AsyncStorage.multiRemove([
      "completedSessionId",
      "productNameAr",
      "productNameEn",
      "customerName",
      "date",
      "time",
    ]);

    console.log("Data removed successfully!");
  };

  // Dynamic styles
  const dynamicStyles = {
    sessionDetailsWrapper: {
      maxWidth: width - 40,
    },
  };

  return (
    <View style={[styles.modalOverlay]}>
      <GradientWrapper replaceStyle={[styles.contentWrap]}>
        {/* Header */}
        <Text style={styles.title}>
          {modalTextOnAppStartup
            ? translations[language]?.page31?.translations?.button13 ||
              "Notes on Previous Session"
            : translations[language]?.page32?.translations?.button5 ||
              "Notes On Session Completion"}
        </Text>

        {/* Close button */}
        <Pressable onPress={toggleModal} style={styles.closeButton}>
          <Image
            source={require("../assets/images/close.png")}
            style={tw`w-24px h-24px`}
          />
        </Pressable>

        {/* Session Details */}
        <View
          style={[
            styles.sessionDetailsWrapper,
            dynamicStyles.sessionDetailsWrapper,
          ]}
        >
          <View>
            <Text style={styles.productTitle}>
              {language === "ar"
                ? sessionState.productNameAr
                : sessionState.productNameEn}
            </Text>
            <Text style={styles.subtitle}>
              {translations[language]?.page32?.translations?.button6 ||
                "provided to"}{" "}
              {sessionState.customerName}
            </Text>
            <Text style={styles.date}>
              {translations[language]?.page32?.translations?.button0 || "on"}{" "}
              {moment(sessionState.date).format("DD-MM-YYYY")}{" "}
              {translations[language]?.page32?.translations?.button || "at"}{" "}
              {moment(sessionState.time, "HH:mm:ss").format("hh:mm A")}
            </Text>
          </View>
        </View>
 {/* Rating Section */}
        <View style={styles.ratingContainer}>
          <Text style={styles.ratingLabel}>
            {translations[language]?.page32?.translations?.ratingLabel || 
              "Rate this session"}
          </Text>
          
          <Rating
            currentRating={ratings}
            setRating={setRatings}
          />
        </View>
        {/* Notes */}
        <Text style={styles.label}>
          {translations[language]?.page32?.translations?.button7 || "Add Notes"}
        </Text>
       
        {/* Add Notes */}
        <CustomInput
          placeholder={
            modalTextOnAppStartup
              ? translations[language]?.page31?.translations?.button14 ||
                "Write your previous session notes here..."
              : translations[language]?.page32?.translations?.button9 ||
                "Write your session notes here..."
          }
          name="notes"
          textInputProps={{
            multiline: true,
            textAlignVertical: "top",
          }}
          inputStyle={styles.input}
          inputWrapperStyle={tw`h-auto`}
          notes={notes}
          setNotes={setNotes}
        />

        {/* Button */}
        <CustomButton
          title={
            translations[language]?.page32?.translations?.button8 ||
            "Save Notes"
          }
          buttonStyle={tw`mt-20px`}
          handleSubmit={onButtonPress}
          loader={loader}
          isDisabled={isDisabled}
        />
      </GradientWrapper>
    </View>
  );
};

export default AddNotesModal;

const styles = StyleSheet.create({
  modalOverlay: tw`bg-overlay bg-opacity-0 flex-1`,
  contentWrap: tw`w-full mt-auto rounded-t-10px p-20px relative min-h-300px`,
  title: tw`font-bold font-oswald_bold text-white text-20px text-center mt-30px`,
  closeButton: tw`absolute right-20px top-20px`,
  sessionDetailsWrapper: tw`flex-row my-20px border border-blue_scale_1 rounded-12px p-10px mx-auto`,
  image: tw`w-56px h-52px rounded-12px mr-10px`,
  productTitle: tw`font-oswald_semibold font-semibold text-16px text-white`,
  subtitle: tw`font-oswald_regular text-13px font-normal text-white`,
  date: tw`font-oswald_regular font-normal text-12px text-gray_scale_2`,
  label: tw`font-oswald_regular font-normal text-14px text-white text-left mb-5px`,
  input: tw`min-h-100px max-h-150px h-auto`,
  ratingContainer: tw`items-center my-25px`,
  ratingLabel: tw`font-oswald_semibold text-white text-16px mb-12px text-center`,
});
