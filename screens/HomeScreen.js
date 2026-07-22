import {
  ActivityIndicator,
  Clipboard,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { LinearGradient } from "expo-linear-gradient";
import tailwind from "twrnc";
import SessionCard from "../components/SessionCard";
import Nav from "../components/Nav";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import CodeCard from "../components/CodeCard";
import HeaderHome from "../components/HeaderHome";
import { useDispatch, useSelector } from "react-redux";
import {
  selectIsModalVisible,
  toggleModalVisibility,
  setIsModalVisible,
  setmodalTextOnAppStartup,
} from "../slices/navSlice";
import { API_BASE_URL } from "../env.json";
import Toast from "react-native-toast-message";
import { RoleContext } from "../context/RoleContext";
import { LanguageContext } from "../context/LanguageContext";
import { setCurrentSession } from "../slices/sessionsSlice";
import { startTracking } from "../utils/location/TrackingService";
import * as TaskManager from "expo-task-manager";
import { InteractionManager } from "react-native";
import { ensureLocationPermissions } from "../utils/location/ensureLocationPermissions";
const HomeScreen = () => {
  const navigation = useNavigation();
  const { language, translations, updateSessionState } =
    useContext(LanguageContext);

  const [token, setToken] = useState(null);
  const [name, setName] = useState(null);
  const [code, setCode] = useState(null);
  const [type, setType] = useState(null);
  const [pdfData, setPdfData] = useState({});

  const [status, setStatus] = useState(null);
  const [isExpired, setIsExpired] = useState(false);

  const [meetingDetails, setMeetingDetails] = useState(null);

  const [nameAr, setNameAr] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loading2, setLoading2] = useState(true);

  const [sessionData, setSessionData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [sessionStatus, setSessionStatus] = useState(sessionData?.status || "");

  const { role } = useContext(RoleContext);
  const isModalVisible = useSelector(selectIsModalVisible);
  const apiCall = useSelector((state) => state.login.apiCall);
  const dispatch = useDispatch();
  const hasCheckedModal = useRef(false);
  const isShowingModal = useRef(false);

  useEffect(() => {
    const checkTasks = async () => {
      const tasks = await TaskManager.getRegisteredTasksAsync();
      // console.log("Registered background tasks:", tasks);
    };

    checkTasks();
  }, []);

  const toggleModal = () => {
    dispatch(toggleModalVisibility());
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [
        [, storedToken],
        [, storedName],
        [, storedCode],
        [, storedNameAr],
        [, storedType],
        [, storedStatus],
      ] = await AsyncStorage.multiGet([
        "token",
        "name",
        "code",
        "nameAr",
        "type",
        "status",
      ]);

      if (storedToken) {
        setToken(storedToken);
      }

      if (storedName) {
        setName(storedName);
      }

      if (storedCode) {
        setCode(storedCode);
      }
      if (storedType) {
        setType(storedType);
      }
      if (storedStatus) {
        setStatus(storedStatus);
      }

      if (storedNameAr) {
        setNameAr(storedNameAr);
      }

      const endpoint =
        role === "teacher"
          ? "teacher/next-session-teacher"
          : "service-provider/next-session";

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          Authorization: `Bearer ${storedToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === "ok") {
          // console.log("Next session details: ", JSON.stringify(data.data));
          // console.log("Next session Data: ", JSON.stringify(data.data));
          setSessionData(data.data);
          setSessionStatus(data.data.status);
          if (!hasCheckedModal.current) {
            showAddNotesModal();
          }
          // 🚀 Check if session is enroute and save to Redux
          if (data.data.status === "enroute") {
            // console.log("Session is enroute, saving to Redux");
            dispatch(
              setCurrentSession({
                id: data.data.id,
                status: data.data.status,
                data: data.data,
              }),
            );

            startTracking().catch((err) =>
              console.log("Manual start error:", err),
            );
          }
        } else {
          setSessionData(null);
          //console.error(data.message);
        }
      } else {
        console.error("Failed to fetch session data:", response.status);
      }
    } catch (error) {
      console.error("Error fetching session data:", error);
    } finally {
      setLoading(false); // Update loading state once data is fetched
      setRefreshing(false); // Set refreshing to false after fetching data
    }
  };

  const fetchPdf = async () => {
    try {
      const [[, storedToken]] = await AsyncStorage.multiGet(["token"]);

      if (storedToken) {
        setToken(storedToken);
      }
      const endpoint =
        role === "teacher"
          ? `teacher/customer/health-profile-teacher`
          : `service-provider/customer/health-profile`;

      const response = await fetch(
        `${API_BASE_URL}${endpoint}?user_id=${sessionData?.user_id}`,
        {
          headers: {
            Authorization: `Bearer ${storedToken}`,
            Accept: "application/json",
          },
        },
      );

      // console.log("fetch pdf response status: ", response);

      if (response.ok) {
        const data = await response.json();
        console.log("mos0083 : ", data?.data);
        setPdfData(data.data);
      } else {
        // console.error("Failed to fetch health data:", response.status);
      }
    } catch (error) {
      console.error("Error fetching health data:", error);
    } finally {
      setLoading(false); // Update loading state once data is fetched
      setRefreshing(false); // Set refreshing to false after fetching data
    }
  };

  const showAddNotesModal = async () => {
    // Prevent multiple triggers
    if (hasCheckedModal.current) {
      console.log("showAddNotesModal blocked by hasCheckedModal");
      return;
    }
    hasCheckedModal.current = true; // lock immediately

    const keys = [
      "completedSessionId",
      "productNameAr",
      "productNameEn",
      "customerName",
      "date",
      "time",
    ];

    try {
      const data = await AsyncStorage.multiGet(keys);
      const result = Object.fromEntries(data);

      dispatch(setmodalTextOnAppStartup(true));

      updateSessionState({
        completedSessionId: result.completedSessionId || null,
        productNameAr: result.productNameAr || null,
        productNameEn: result.productNameEn || null,
        customerName: result.customerName || null,
        date: result.date || null,
        time: result.time || null,
      });

      if (result.completedSessionId) {
        InteractionManager.runAfterInteractions(() => {
          dispatch(setIsModalVisible(true));
        });
      }
    } catch (error) {
      console.error("❌ Error retrieving completed session:", error);
      hasCheckedModal.current = false; // allow retry on error
    }
  };

  // useEffect(() => {
  //   fetchData();
  //   if (apiCall === "") {
  //     showAddNotesModal();
  //   }
  // }, [sessionStatus, apiCall]);

  useEffect(() => {
    fetchData();
  }, [apiCall]);

  useFocusEffect(
    useCallback(() => {
      getDemoSession();

      // Only check modal once per app session
      if (!hasCheckedModal.current) {
        showAddNotesModal();
      }
    }, []),
  );

  useEffect(() => {
    if (sessionData?.user_id) {
      fetchPdf();
    }
  }, [sessionData?.user_id]);

  const onRefresh = async () => {
    getDemoSession();
    setRefreshing(true);
    hasCheckedModal.current = false;
    await fetchData();
    if (!hasCheckedModal.current) {
      await showAddNotesModal();
    }
    if (sessionData?.status === "enroute" || sessionStatus === "enroute") {
      await ensureLocationPermissions(language, translations);
    }
  };

  const getDemoSession = async () => {
    const token2 = await AsyncStorage.getItem("token");
    if (token2) {
      try {
        const endpoint =
          role === "teacher"
            ? "teacher/demo-session-details-teacher"
            : "service-provider/demo-session-details";

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
          headers: { Authorization: `Bearer ${token2}` },
        });

        const data = await response.json();

        if (data.message.includes("has expired")) {
          console.log("demo session expired");
          setIsExpired(true);
          setLoading2(false);
          return;
        }

        if (data?.status == 200) {
          console.log("Demo session details: ", JSON.stringify(data.data));
          setMeetingDetails(data.data);
          setLoading2(false);
        } else {
          setLoading2(false);
        }
      } catch (error) {
        console.log("response error :", error);
        setLoading2(false);
      }
    }
  };

  // console.log("response : ",sessionData);

  const copyToClipboard = (text) => {
    Clipboard.setString(text);
    Toast.show({
      type: "success",
      text1:
        translations[language]?.page32?.translations?.alert1 ||
        `Copied to your clipboard`,
      visibilityTime: 4000,
    });
  };

  const showSuccessAlert = () => {
    Toast.show({
      type: "success",
      text1: translations[language]?.page31?.translations?.alert4 || "Success",
      text2:
        translations[language]?.page31?.translations?.button11 ||
        "Thank you! Your notes have been added.",
      visibilityTime: 5000,
    });
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#114567", "#001A3D"]}
        style={[tailwind`h-full pt-15`, styles.gradient]}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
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
          <HeaderHome name={name} nameAr={nameAr} />

          <CodeCard code={code} copyToClipboard={copyToClipboard} />
          {loading2 ? (
            <ActivityIndicator
              style={{ marginTop: 100, marginBottom: 100 }}
              size="large"
              color="#00BFFF"
            />
          ) : (
            type == "freelancer" &&
            status == "accepted-for-demo" &&
            !isExpired && (
              <View style={tailwind`mb-4 mx-3 mt-6 items-center`}>
                <Pressable
                  style={tailwind`w-[100%] h-65 relative items-center justify-center`}
                  onPress={() =>
                    navigation.navigate("DemoSession", {
                      details: meetingDetails,
                    })
                  }
                >
                  <Image
                    source={require("../assets/images/demo.jpg")}
                    style={tailwind`w-[98%] h-65 rounded-xl`}
                    resizeMode="cover"
                  />
                  <Text
                    style={tailwind`absolute bottom-22 text-white text-2xl font-bold`}
                  >
                    SCHEDULE
                  </Text>
                  <Text
                    style={tailwind`absolute bottom-14 text-white text-2xl font-bold`}
                  >
                    DEMO SESSION
                  </Text>
                </Pressable>
              </View>
            )
          )}

          <View>
            <View
              style={tailwind`mt-10 ml-5 mr-5 flex-row justify-between items-center`}
            >
              <Text style={tailwind`text-white text-xl`}>
                {translations[language]?.page32?.translations?.title3 ||
                  "Sessions"}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate("BookingScreen")}
              >
                <Text style={tailwind`text-white`}>
                  {translations[language]?.page32?.translations?.link1 ||
                    "View All"}
                </Text>
              </TouchableOpacity>
            </View>
            {loading ? (
              <ActivityIndicator size="large" color="#00BFFF" />
            ) : sessionData ? (
              <View>
                <SessionCard
                  sessionData={sessionData}
                  pdfData={pdfData}
                  sessionStatus={sessionStatus}
                  setSessionStatus={setSessionStatus}
                  showEnrouteNote={sessionStatus === "enroute" ? true : false}
                />
              </View>
            ) : (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>
                  {translations[language]?.page31?.translations?.button10 ||
                    "No Upcoming Sessions"}
                </Text>
              </View>
              // <Pressable
              //   style={[
              //     tailwind`m-5 p-5 rounded-md mb-25`,
              //     { backgroundColor: "#041F37" },
              //   ]}
              // >
              //   <Text style={tailwind`text-l text-white`}>
              //     {translations[language]?.page31?.translations?.button10 ||
              //       "No Upcoming Sessions"}
              //   </Text>
              // </Pressable>
            )}
          </View>

          <View style={tailwind`mb-25`}></View>
        </ScrollView>

        {/* Add Notes Modal */}
        {/* <Modal
          isVisible={isModalVisible}
          onBackdropPress={toggleModal}
          onRequestClose={toggleModal}
          transparent={true}
          style={tailwind`m-0 justify-end`}
          animationIn="slideInUp"
          animationOut="slideOutDown"
        >
          <AddNotesModal showSuccessAlert={showSuccessAlert} />
        </Modal> */}
      </LinearGradient>
      <Nav />
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 0, // Ensure no unintended padding at the top
    marginTop: 0, // Ensure no unintended margin at the top
  },
  emptyBox: {
    margin: 25,
    padding: 30,
    borderRadius: 16,
    backgroundColor: "#0B2A4D",
    alignItems: "center",
  },
  emptyText: {
    color: "#C0D8F0",
    fontSize: 15,
  },
});
