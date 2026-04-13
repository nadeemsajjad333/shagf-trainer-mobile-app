import { LinearGradient } from "expo-linear-gradient";
import React, { useContext, useEffect, useRef, useState } from "react";
import tailwind from "twrnc";
import {
  View,
  StyleSheet,
  Text,
  Alert,
  Pressable,
  Image,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../env.json";
import { useNavigation } from "@react-navigation/native";
import { MainButton, MyHeader } from "../components/Button";
import * as Location from "expo-location";
import { LanguageContext } from "../context/LanguageContext";
import { RoleContext } from "../context/RoleContext";

const SignupDocuments = () => {
  const [CNIC, setCNICUri] = useState(null);
  const [PROFILE, setPROFILEUri] = useState(null);
  const [ADDRESS, setADDRESSUri] = useState(null);
  const [CERTIFICATE, setCERTIFICATEUri] = useState(null);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const { language, translations } = useContext(LanguageContext);
  const { role } = useContext(RoleContext);

  const nav = useNavigation();

  const submitDocuments = async () => {
    const token = await AsyncStorage.getItem("token");

    if (!CNIC?.uri || !PROFILE?.uri) {
      return Alert.alert("Alert", "Please attach your pic and CNIC ");
    }

    const formData = new FormData();

    if (CNIC?.uri) {
      formData.append("id_copy", {
        uri: CNIC.uri,
        type: CNIC.mimeType || "image/jpeg", // ensure MIME type is set
        name: CNIC.fileName || `id_copy_${Date.now()}.jpg`, // fallback filename
      });
    }

    if (PROFILE?.uri) {
      formData.append("picture", {
        uri: PROFILE.uri,
        type: PROFILE.mimeType || "image/jpeg",
        name: PROFILE.fileName || `profile_${Date.now()}.jpg`,
      });
    }

    if (ADDRESS?.uri) {
      formData.append("address_copy", {
        uri: ADDRESS.uri,
        type: ADDRESS.mimeType?.startsWith("image/")
          ? ADDRESS.mimeType
          : "image/jpeg",
        name: ADDRESS.fileName || `address_${Date.now()}.jpg`,
      });
    }

    if (CERTIFICATE?.uri) {
      formData.append("certificate", {
        uri: CERTIFICATE.uri,
        type: CERTIFICATE.mimeType?.startsWith("image/")
          ? CERTIFICATE.mimeType
          : "image/jpeg",
        name: CERTIFICATE.fileName || `certificate_${Date.now()}.jpg`,
      });
    }

    try {
      setLoading(true);
      const endpoint =
        role === "teacher"
          ? "teacher/register-teacher-2"
          : "service-provider/register-trainer-2";
      console.log("endpoint ", endpoint);
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      console.log("data upload ", data);

      if (data.status == "ok") {
        setLoading(false);
        await AsyncStorage.setItem(
          "register_step",
          data.data?.registration_step?.toString(),
        );
        nav.replace("SignupGoals");
      }
      console.log("Document success ******* : \n ", data);
      setLoading(false);
    } catch (error) {
      console.log("error doc ; ", error);
      setLoading(false);
    }
  };

  // const pickImage = async (d, autoRepeat = false) => {
  //   const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  //   console.log(" pickImage ", permission.granted);

  //   if (!permission.granted) {
  //     Alert.alert("Permission required", "Please allow gallery access.");
  //     return;
  //   } else {
  //     let result = await ImagePicker.launchImageLibraryAsync({
  //       mediaTypes: ImagePicker.MediaTypeOptions.Images,
  //       allowsEditing: true,
  //       aspect: [4, 3],
  //       quality: 1,
  //     });

  const pickImage = async (d, autoRepeat = false) => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission required", "Please allow gallery access.");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1, // keep quality 1 here (we'll compress before upload)
    });

    if (!result.canceled) {
      const asset = result.assets[0];

      // Normalize data for upload
      const imageData = {
        uri: asset.uri,
        mimeType: "image/jpeg", // Expo doesn't return type
        fileName: `image_${Date.now()}.jpg`, // generate fallback filename
      };

      if (d == 1) {
        setCNICUri(imageData);
      } else if (d == 2) {
        setPROFILEUri(imageData);
      } else if (d == 3) {
        setADDRESSUri(imageData);
      } else if (d == 4) {
        setCERTIFICATEUri(imageData);
      }

      // 👇 Reopen dialog automatically if requested
      if (autoRepeat) {
        pickImage(d, true);
      }
    }

    const getAddressFromCoords = async (lat, lng) => {
      const apiKey = "AIzaSyB_TEVr7wHtBaNxxtcnDCtepFK45hO-I-s";
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`,
      );
      const data = await response.json();

      if (data.status === "OK") {
        return data.results[0].formatted_address;
      } else {
        j;
        throw new Error("Reverse geocoding failed");
      }
    };

    useEffect(() => {
      (async () => {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setErrorMsg("Permission to access location was denied");
          return;
        }

        let location = await Location.getCurrentPositionAsync({});
        setLocation(location);

        getAddressFromCoords(
          location.coords.latitude,
          location.coords.longitude,
        );
      })();
    }, []);

    return (
      <LinearGradient
        colors={["#114567", "#001A3D"]}
        style={[tailwind`h-full`, styles.gradient]}
      >
        <ScrollView>
          <View style={styles.container}>
            <MyHeader
              txt={
                translations[language]?.page62?.translations?.title3 ??
                "Docuement Uploads"
              }
              onPress={() => nav.goBack()}
            />

            {/* <Text style={styles.subtitle}>
          Upload a clear image of your ID or document
        </Text> */}

            {/* <View style={styles.container0}>
          <Pressable
            style={[
              styles.container1,
              { width: size, height: size, borderRadius: size / 2 },
            ]}
            onPress={() => pickImage(2)}
          >
            {profileUri?.uri ? (
              <Image
                source={{ uri: profileUri.uri }}
                style={[
                  styles.image1,
                  { width: size, height: size, borderRadius: size / 2 },
                ]}
                resizeMode="cover"
              />
            ) : (
              <Feather
                name="user"
                size={73}
                color="#fff"
                style={[
                  tailwind`p-2 rounded-md`,
                  { borderColor: "#252A3E", backgroundColor: "#041F37" },
                ]}
              />
            )}
          </Pressable>
        </View> */}

            <View style={{}}>
              <Text style={styles.title2}>
                {translations[language]?.page62?.translations?.label8 ??
                  "National ID"}
              </Text>

              {CNIC?.uri ? (
                <Image source={{ uri: CNIC.uri }} style={styles.imagePreview} />
              ) : (
                <Pressable
                  style={styles.imagePlaceholder}
                  onPress={() => pickImage(1)}
                >
                  <Text style={{ color: "#999" }}>
                    {translations[language]?.page62?.translations?.plac5 ??
                      " 1 "}
                  </Text>
                </Pressable>
              )}
              <Text style={styles.title2}>
                {translations[language]?.page62?.translations?.label9 ??
                  "Photo"}{" "}
              </Text>

              {PROFILE?.uri ? (
                <Image
                  source={{ uri: PROFILE.uri }}
                  style={styles.imagePreview}
                />
              ) : (
                <Pressable
                  style={styles.imagePlaceholder}
                  onPress={() => pickImage(2)}
                >
                  <Text style={{ color: "#999" }}>
                    {translations[language]?.page62?.translations?.plac6 ??
                      " 2 "}{" "}
                  </Text>
                </Pressable>
              )}

              <Text style={styles.title2}>
                {" "}
                {translations[language]?.page62?.translations?.label10 ??
                  "National address proof"}{" "}
              </Text>

              {ADDRESS?.uri ? (
                <Image
                  source={{ uri: ADDRESS.uri }}
                  style={styles.imagePreview}
                />
              ) : (
                <Pressable
                  style={styles.imagePlaceholder}
                  onPress={() => pickImage(3)}
                >
                  <Text style={{ color: "#999" }}>
                    {translations[language]?.page62?.translations?.plac7 ??
                      " 3 "}{" "}
                  </Text>
                </Pressable>
              )}

              <Text style={styles.title2}>
                {translations[language]?.page62?.translations?.label11 ??
                  "Certified certificate (optional)"}{" "}
              </Text>
              {CERTIFICATE?.uri ? (
                <Image
                  source={{ uri: CERTIFICATE.uri }}
                  style={styles.imagePreview}
                />
              ) : (
                <Pressable
                  style={styles.imagePlaceholder}
                  onPress={() => pickImage(4)}
                >
                  <Text style={{ color: "#999" }}>
                    {translations[language]?.page62?.translations?.plac9 ??
                      " 4 "}
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        </ScrollView>
        <View style={tailwind`mt-5`}></View>
        <MainButton
          txt={
            translations[language]?.page62?.translations?.submit_doc ??
            "submit_doc"
          }
          onPress={submitDocuments}
          loading={loading}
          // onPress={()=> nav.navigate('SignupGoals')}
        />
      </LinearGradient>
    );
  };
};

export default SignupDocuments;

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    padding: 20,
    marginTop: 30,
    //   justifyContent: 'center',
  },

  title2: {
    fontSize: 18,
    fontWeight: "500",
    marginBottom: 10,
    color: "#ffffff",
    alignContent: "flex-start",
    textAlign: "left",
  },

  container0: {
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    width: "100%",
    marginBottom: 20,
  },
  container1: {
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#ccc",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  image1: {
    width: "100%",
    height: "100%",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 20,
    textAlign: "center",
  },
  imagePreview: {
    width: "100%",
    height: 150,
    borderRadius: 12,
    marginBottom: 20,
  },

  imagePlaceholder: {
    width: "100%",
    height: 150,
    // backgroundColor: "#f0f0f0",
    // backgroundColor:'#001A3D',
    backgroundColor: "transparent",
    borderColor: "#007BFF",
    borderWidth: 1,

    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
    marginHorizontal: 5,
  },
  optionButton: {
    flex: 1,
    backgroundColor: "#eee",
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: "center",
  },
  optionText: {
    fontSize: 14,
    color: "#333",
  },
  submitButton: {
    backgroundColor: "#007BFF",
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  submitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
