import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useContext, useEffect, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import tailwind from "twrnc";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LanguageContext } from "../context/LanguageContext";
import Modal from "react-native-modal";
import CustomerCareModal from "../modals/CustomerCareModal";
import { API_BASE_URL, IMAGE_BASE_URL } from "../env.json";
import Nav from "../components/Nav";
import { RoleContext } from "../context/RoleContext";

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);
  const [loading, setLoading] = useState(true);
  const [sessionData, setSessionData] = useState(null);
  const [token, setToken] = useState(null);
  const [nameAr, setNameAr] = useState(null);
  const [roleAr, setRoleAr] = useState(null);

  const { role } = useContext(RoleContext);

  const [profilePicStatus, setProfilePicStatus] = useState();
  const [profilePicUri, setProfilePicUri] = useState();
  const [isModalVisible, setModalVisible] = useState(false);

  const toggleModal = () => setModalVisible(!isModalVisible);

  // const handleCustomerCare = () => {
  //   const url = `https://wa.me/message/IIONO2A52IABE1`;
  //   Linking.openURL(url).catch((err) =>
  //     console.error("Couldn't load page", err),
  //   );
  // };

  const handleLogout = async () => {
    try {
      await AsyncStorage.multiRemove([
        "code",
        "token",
        "name",
        "expoPushToken",
        "photo",
        "nameAr",
      ]);
      navigation.reset({
        index: 0,
        routes: [{ name: "RoleSelection" }],
      });
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  // delete
  const handleDelete = async () => {
    const token2 = await AsyncStorage.getItem("token");
    if (token2) {
      try {
        const endpoint =
          role === "teacher"
            ? "teacher/delete-teacher"
            : "service-provider/delete";
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
          headers: { Authorization: `Bearer ${token2}` },
        });

        const data = await response.json();
        // if (data?.status === "ok") {
        await AsyncStorage.multiRemove([
          "code",
          "token",
          "name",
          "expoPushToken",
          "photo",
          "nameAr",
        ]);
        navigation.reset({
          index: 0,
          routes: [{ name: "RoleSelection" }],
        });
        navigation.reset({
          index: 0,
          routes: [{ name: "RoleSelection" }],
        });
        // }
      } catch (error) {
        console.log("response error :", error);
      }
    }
  };

  const confirmLogout = () => {
    Alert.alert(
      translations[language]?.page31?.translations?.alert5 || "Confirm",
      translations[language]?.page33?.translations?.alert1 ||
        "Are you sure you want to log out?",
      [
        {
          text:
            translations[language]?.page31?.translations?.alert2 || "Cancel",
          style: "cancel",
        },
        {
          text: translations[language]?.page31?.translations?.alert1 || "Ok",
          onPress: handleLogout,
        },
      ],
    );
  };

  const confirmDelete = () => {
    Alert.alert(
      translations[language]?.page31?.translations?.alert5 || "Confirm",
      language == "en"
        ? "Are you sure you want to permanently delete your account?"
        : "هل أنت متأكد أنك تريد حذف حسابك نهائيًا؟",
      [
        {
          text:
            translations[language]?.page31?.translations?.alert2 || "Cancel",
          style: "cancel",
        },
        {
          text: translations[language]?.page31?.translations?.alert1 || "Ok",
          onPress: handleDelete,
        },
      ],
    );
  };
  // console.log("roleAr. :",roleAr);

  const fetchData = async () => {
    try {
      const [[, storedToken], [, storedNameAr], [, roleType]] =
        await AsyncStorage.multiGet(["token", "nameAr", "role"]);
      if (storedToken) setToken(storedToken);
      if (storedNameAr) setNameAr(storedNameAr);
      if (roleType) setRoleAr(roleType);

      console.log(
        "here are the stored token storedNameAr and roleTypeAr",
        storedToken,
        storedNameAr,
        roleType,
      );

      const endpoint =
        role === "teacher"
          ? "teacher/teacherprofile"
          : "service-provider/profile";

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${storedToken}` },
      });

      console.log("response from the trainer profile", response);

      if (response.ok) {
        const data = await response.json();

        console.log("here is the data", data);
        const profilePicResponse = await fetch(
          role === "teacher"
            ? `${IMAGE_BASE_URL}${data.data.teacher?.photo}`
            : `${IMAGE_BASE_URL}${data.data.service_provider_profile?.photo}`,
        );
        setProfilePicUri(
          role === "teacher"
            ? data.data.teacher?.photo
            : data.data.service_provider_profile?.photo,
        );
        setProfilePicStatus(profilePicResponse.status);

        if (data.status === "ok") {
          setSessionData(data.data);
        } else {
          setSessionData(null);
        }
      } else {
        console.error("Failed to fetch:", response.statusText);
      }
    } catch (error) {
      console.error("Error fetching session data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#114567", "#001A3D"]}
        style={tailwind`h-full w-full`}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={tailwind`items-center mt-16`}>
            <Text style={tailwind`text-white text-xl font-bold`}>
              {translations[language]?.page32?.translations?.nav3 || "Account"}
            </Text>
          </View>

          {loading ? (
            <View style={tailwind`justify-center items-center mt-20`}>
              <ActivityIndicator size="large" color="#00BFFF" />
            </View>
          ) : (
            <>
              <View style={tailwind`items-center mt-6`}>
                {profilePicUri && profilePicStatus !== 404 ? (
                  <Image
                    source={{ uri: IMAGE_BASE_URL + profilePicUri }}
                    style={styles.profileImage}
                  />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Feather name="user" size={50} color="#ccc" />
                  </View>
                )}
                <Text style={styles.nameText}>
                  {language === "ar"
                    ? nameAr
                    : role === "teacher"
                      ? sessionData?.teacher?.name
                      : sessionData?.service_provider_profile?.name}
                </Text>

                <View style={styles.infoContainer}>
                  <View style={styles.infoRow}>
                    <Feather name="mail" size={16} color="#00BFFF" />
                    <Text style={styles.infoText}>{sessionData?.email}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Feather name="phone" size={16} color="#00BFFF" />
                    <Text style={styles.infoText}>{sessionData?.mobileno}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.menuContainer}>
                {[
                  {
                    title:
                      translations[language]?.page33?.translations?.label1 ||
                      "Sessions",
                    icon: require("../assets/icons/booking.png"),
                    screen: "BookingScreen",
                  },
                  {
                    title:
                      translations[language]?.page33?.translations?.label2 ||
                      "Summary",
                    icon: require("../assets/icons/summary.png"),
                    screen: "SummaryScreen",
                  },
                  // {
                  //   title:
                  //     translations[language]?.page33?.translations?.label44||
                  //     "MemberShip Details",
                  //   icon: require("../assets/icons/certificate.png"),
                  //   screen: "UploadCertificate",
                  // },

                  {
                    title:
                      roleAr === "24"
                        ? "Team/Profile Details"
                        : "Profile Details",
                    icon: require("../assets/icons/certificate.png"),
                    screen: roleAr === "24" ? "TeamDetails" : "PackagesDetails",
                  },
                  {
                    title:
                      translations[language]?.page33?.translations?.label3 ||
                      "Slots",
                    icon: require("../assets/icons/slots.png"),
                    screen: "SlotsScreen",
                  },
                  {
                    title:
                      translations[language]?.page33?.translations?.label4 ||
                      "Language",
                    icon: require("../assets/icons/language.png"),
                    screen: "MyLanguageScreen",
                  },
                  {
                    title:
                      translations[language]?.page33?.translations?.label44 ||
                      "Leave Request",
                    icon: require("../assets/icons/leave1.png"),
                    screen: "LeaveRequest",
                  },

                  //  {
                  //   title:
                  //     translations[language]?.page33?.translations?.label44||
                  //     "Upload Certicate",
                  //   icon: require("../assets/icons/certificate.png"),
                  //   screen: "UploadCertificate",
                  // },
                ].map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.card}
                    onPress={() => {
                      if (index == 2 && roleAr == 24) {
                        Alert.alert(
                          "Team Details",
                          "would you like to view team details",
                          [
                            {
                              text: "No",
                              onPress: () =>
                                navigation.navigate("PackagesDetails"),
                            },
                            {
                              text: "Yes",
                              onPress: () => navigation.navigate(item.screen),
                            },
                          ],
                        );
                      } else {
                        navigation.navigate(item.screen);
                      }
                    }}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={["#0F3057", "#001A3D"]}
                      style={styles.cardGradient}
                    >
                      <Image
                        source={item.icon}
                        style={styles.cardIcon}
                        resizeMode="contain"
                      />
                      <Text
                        style={[
                          styles.cardText,
                          { fontSize: language == "en" ? 14 : 12 },
                        ]}
                      >
                        {item.title}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.footerContainer}>
                <TouchableOpacity
                  activeOpacity={0.5}
                  style={styles.outlineButton}
                  onPress={toggleModal}
                >
                  <Text
                    style={[
                      styles.outlineText,
                      { fontSize: language == "en" ? 16 : 13 },
                    ]}
                  >
                    {translations[language]?.page33?.translations?.button1 ||
                      "Customer Care"}
                  </Text>
                </TouchableOpacity>

                <Modal
                  isVisible={isModalVisible}
                  onBackdropPress={toggleModal}
                  style={tailwind`m-0 justify-end`}
                  animationIn="slideInUp"
                  animationOut="slideOutDown"
                >
                  <CustomerCareModal tModal={toggleModal} />
                </Modal>

                <TouchableOpacity
                  activeOpacity={0.5}
                  style={[styles.outlineButton]}
                  onPress={confirmLogout}
                >
                  <Text
                    style={[
                      styles.outlineText,
                      { fontSize: language == "en" ? 16 : 13 },
                    ]}
                  >
                    {translations[language]?.page33?.translations?.button2 ||
                      "Logout"}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  style={styles.deleteButton}
                  onPress={confirmDelete}
                >
                  <Text
                    style={[
                      styles.deleteText,
                      { fontSize: language == "en" ? 16 : 13 },
                    ]}
                  >
                    {language == "en" ? "Delete" : "يمسح"}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>
      </LinearGradient>

      <Nav />
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#001A3D",
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "#00BFFF",
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#041F37",
    justifyContent: "center",
    alignItems: "center",
  },
  nameText: {
    color: "white",
    fontSize: 20,
    fontWeight: "600",
    marginTop: 10,
  },
  infoContainer: {
    marginTop: 10,
    alignItems: "center",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 3,
  },
  infoText: {
    color: "#B3B3B3",
    marginLeft: 6,
    fontSize: 14,
  },
  menuContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    marginVertical: 20,
  },
  card: {
    width: "38%",
    height: 90,
    borderRadius: 16,
    marginVertical: 8,
    overflow: "hidden",
    elevation: 3,
  },
  cardGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  cardIcon: {
    width: 35,
    height: 35,
    marginBottom: 10,
  },
  cardText: {
    color: "white",
    fontSize: 14,
    textAlign: "center",
  },
  footerContainer: {
    marginHorizontal: 20,
    marginBottom: 30,
  },
  outlineButton: {
    borderWidth: 2,
    borderColor: "white",
    borderRadius: 10,
    paddingVertical: 14,
    marginBottom: 12,
  },

  deleteButton: {
    borderColor: "#f22500",
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 14,
    marginBottom: 70,
  },

  deleteButtonFixed: {
    position: "absolute",
    bottom: 80,
    left: 20,
    right: 20,
    borderColor: "#f22500",
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 14,
    zIndex: 999,
  },
  deleteText: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },

  outlineText: {
    color: "white",
    textAlign: "center",
    fontWeight: "500",
    fontSize: 15,
  },
});
