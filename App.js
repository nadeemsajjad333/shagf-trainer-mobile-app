import { StatusBar } from "expo-status-bar";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store } from "./store";
import LoginScreen from "./screens/LoginScreen";
import {
  KeyboardAvoidingView,
  Platform,
  View,
  ActivityIndicator,
  Text,
  BackHandler,
} from "react-native";
import "react-native-gesture-handler";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import HomeScreen from "./screens/HomeScreen";
import BookingScreen from "./screens/BookingScreen";
import ProfileScreen from "./screens/ProfileScreen";
import SlotsScreen from "./screens/SlotsScreen";
import SummaryScreen from "./screens/SummaryScreen";
import LanguageSelection from "./screens/LanguageScreen";
import { LanguageProvider } from "./context/LanguageContext";
import { useEffect, useState, useRef, useContext } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import ForgotPasswordScreen from "./screens/ForgotPasswordScreen";
// import tw from 'twrnc'; // Import twrnc
import tw from "./utils/Tw";
import { API_BASE_URL } from "./env.json";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import MyLanguageScreen from "./screens/MyLanguageScreen";
import Toast, { BaseToast } from "react-native-toast-message";
import SignupScreen from "./screens/SignupScreen";
import SignupVerify from "./screens/SignupVerify";
import SignupDocuments from "./screens/SignupDocuments";
import SignupGoals from "./screens/SignupGoals";
import DemoSession from "./screens/DemoSession";
import RecordFitness from "./screens/RecordFitness";
// import "./utils/location/BackgroundTask";
import Tracker from "./utils/location/Tracker";
import { LeaveRequest } from "./screens/LeaveRequest";
import { UploadCertificate } from "./screens/UploadCertificate";
import SummaryDetailsScreen from "./screens/SummaryDetailsScreen";
import { TeamDetails } from "./screens/TeamDetails";
import { PackagesDetails } from "./screens/PackagesDetails";
import { RoleProvider } from "./context/RoleContext";
import RoleSelection from "./screens/RoleSelectionScreen";
import ProfileDetailScreen from "./screens/ProfileDetailsScreen";
import MyCustomersScreen from "./screens/MyCustomersScreen";
import CustomerDetailScreen from "./screens/CustomerDetailScreen";
import SpInAppUpdates, {
  IAUInstallStatus,
  IAUUpdateKind,
} from "sp-react-native-in-app-updates";
import { RoleContext } from "./context/RoleContext";
import { LanguageContext } from "./context/LanguageContext";
import { selectIsModalVisible, setIsModalVisible } from "./slices/navSlice";
import AddNotesModal from "./modals/AddNotesModal";
import Modal from "react-native-modal";

if (!BackHandler.removeEventListener) {
  BackHandler.removeEventListener = () => {};
}

const Stack = createStackNavigator();

const toastConfig = {
  success: (props) => (
    <BaseToast
      {...props}
      style={{ borderLeftColor: "#69C779" }}
      text2Style={{
        color: "black",
      }}
    />
  ),
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function handleRegistrationError(errorMessage) {
  // Push registration issues (e.g. permission denied) are non-critical — log
  // quietly instead of blocking the UI with an alert on every launch.
  console.warn("[push]", errorMessage);
}

async function registerForPushNotificationsAsync() {
  if (Platform.OS === "android") {
    // ✅ Provide the full configuration object (not placeholder)
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  if (!Device.isDevice) {
    handleRegistrationError("Must use physical device");
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") {
    handleRegistrationError("Permission not granted");
    return null;
  }

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;
  if (!projectId) {
    handleRegistrationError("Project ID not found");
    return null;
  }

  try {
    const pushTokenString = (
      await Notifications.getExpoPushTokenAsync({ projectId })
    ).data;
    return pushTokenString;
  } catch (e) {
    handleRegistrationError(`${e}`);
    return null;
  }
}

async function saveTokenToAsyncStorage(token) {
  try {
    await AsyncStorage.setItem("expoPushToken", token);
  } catch (error) {
    console.error("Failed to save the push token to AsyncStorage", error);
  }
}

async function getTokenFromAsyncStorage() {
  try {
    const token = await AsyncStorage.getItem("expoPushToken");
    return token;
  } catch (error) {
    console.error("Failed to get the push token from AsyncStorage", error);
    return null;
  }
}

async function updateTokenOnServer(newToken) {
  const storedToken = await AsyncStorage.getItem("token");
  const storedRole = await AsyncStorage.getItem("role");

  try {
    const endpoint =
      storedRole === "teacher"
        ? "teacher/update-expo-token-teacher"
        : "service-provider/update-expo-token";
    if (storedToken) {
      await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${storedToken}`,
        },
        body: JSON.stringify({ token: newToken, device: Platform.OS }),
      });
    }
  } catch (error) {
    console.error("Failed to update the token on the server", error);
  }
}

function AppNavigator({ initialRoute }) {
  const { role } = useContext(RoleContext);
  return (
    <LanguageProvider role={role}>
      <LanguageConsumer initialRoute={initialRoute} />
    </LanguageProvider>
  );
}

function LanguageConsumer({ initialRoute }) {
  const navigationRef = useRef();
  const dispatch = useDispatch();
  const isModalVisible = useSelector(selectIsModalVisible);

  const toggleModal = () => dispatch(setIsModalVisible(false));

  const { language, translations } = useContext(LanguageContext);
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
    <>
      <NavigationContainer ref={navigationRef}>
        <View style={{ flex: 1, backgroundColor: "#041F37" }}>
          <StatusBar style="light" backgroundColor="#041F37" />
          <KeyboardAvoidingView
            style={tw`flex-1`}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={Platform.OS === "ios" ? -100 : 0}
          >
            <Stack.Navigator initialRouteName={initialRoute}>
              <Stack.Screen
                name="RoleSelection"
                options={{ headerShown: false }}
                component={RoleSelection}
              />
              <Stack.Screen
                name="LanguageSelection"
                options={{ headerShown: false }}
                component={LanguageSelection}
              />
              <Stack.Screen
                name="LoginScreen"
                component={LoginScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="SignupScreen"
                component={SignupScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="SignupVerify"
                component={SignupVerify}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="SignupDocuments"
                component={SignupDocuments}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="SignupGoals"
                component={SignupGoals}
                options={{ headerShown: false }}
              />

              <Stack.Screen
                name="ForgotPasswordScreen"
                component={ForgotPasswordScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="HomeScreen"
                component={HomeScreen}
                options={{
                  headerShown: false,
                  gestureEnabled: false,
                  gestureDirection: "horizontal",
                }}
              />
              <Stack.Screen
                name="BookingScreen"
                component={BookingScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="LeaveRequest"
                component={LeaveRequest}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="UploadCertificate"
                component={UploadCertificate}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="TeamDetails"
                component={TeamDetails}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="PackagesDetails"
                component={PackagesDetails}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="DemoSession"
                component={DemoSession}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="RecordFitness"
                component={RecordFitness}
                options={{ headerShown: false }}
              />

              <Stack.Screen
                name="ProfileScreen"
                component={ProfileScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="SummaryScreen"
                component={SummaryScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="SummaryDetailsScreen"
                component={SummaryDetailsScreen}
                options={{ headerShown: false }}
              />

              <Stack.Screen
                name="SlotsScreen"
                component={SlotsScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="MyLanguageScreen"
                options={{ headerShown: false }}
                component={MyLanguageScreen}
              />
              <Stack.Screen
                name="ProfileDetailScreen"
                options={{ headerShown: false }}
                component={ProfileDetailScreen}
              />
              <Stack.Screen
                name="MyCustomersScreen"
                options={{ headerShown: false }}
                component={MyCustomersScreen}
              />
              <Stack.Screen
                name="CustomerDetailScreen"
                options={{ headerShown: false }}
                component={CustomerDetailScreen}
              />
            </Stack.Navigator>
          </KeyboardAvoidingView>
          {/* Toast Component */}
          <Toast
            containerStyle={{ zIndex: 9999 }}
            topOffset={60}
            config={toastConfig}
          />

          <Tracker />
        </View>
      </NavigationContainer>

      <Modal
        isVisible={isModalVisible}
        onBackdropPress={toggleModal}
        onRequestClose={toggleModal}
        transparent
        style={tw`m-0 justify-end`}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        avoidKeyboard={true}
      >
        <AddNotesModal showSuccessAlert={showSuccessAlert} />
      </Modal>
    </>
  );
}

export default function App() {
  const [initialRoute, setInitialRoute] = useState(""); // Default initial route

  const [expoPushToken, setExpoPushToken] = useState("");
  const [notification, setNotification] = useState(undefined);
  const notificationListener = useRef();
  const responseListener = useRef();
  const [isLoading, setIsLoading] = useState(true); // Loading state to wait until data is fetched

  const inAppUpdates = useRef(new SpInAppUpdates(false)).current;

  useEffect(() => {
    checkAppUpdate();
  }, []);

  useEffect(() => {
    // Below function gets Token and Language from async storage
    getTokenAndLanguage();

    const managePushToken = async () => {
      const storedToken = await getTokenFromAsyncStorage();
      const currentToken = await registerForPushNotificationsAsync();

      // If no token could be obtained, keep the stored one (if any) and skip saving
      if (!currentToken) {
        if (storedToken) {
          setExpoPushToken(storedToken);
        }
        return;
      }

      // Tokens differ → update storage and server
      if (storedToken !== currentToken) {
        setExpoPushToken(currentToken);
        await saveTokenToAsyncStorage(currentToken);
        await updateTokenOnServer(currentToken);
      } else {
        setExpoPushToken(storedToken);
      }
    };

    // Call it (but also catch errors)
    managePushToken().catch((error) => {
      console.warn("Push token management failed:", error);
      // Optionally set a fallback value
      setExpoPushToken("unavailable");
    });

    managePushToken().catch((error) => setExpoPushToken(`${error}`));

    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        setNotification(notification);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log(response);
      });

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, []);

  const checkAppUpdate = async () => {
    try {
      const result = await inAppUpdates.checkNeedsUpdate();

      if (result.shouldUpdate) {
        const updateOptions = Platform.select({
          ios: {
            forceUpgrade: true,
          },
          android: {
            updateType: IAUUpdateKind.IMMEDIATE,
          },
        });

        if (!updateOptions) return;

        inAppUpdates.addStatusUpdateListener((downloadStatus) => {
          if (downloadStatus.status === IAUInstallStatus.DOWNLOADED) {
            inAppUpdates.installUpdate();
          }
        });

        await inAppUpdates.startUpdate(updateOptions);
      }
    } catch (e) {
      console.log("Update check failed:", e);
    }
  };

  const getTokenAndLanguage = async () => {
    try {
      const storedToken = await AsyncStorage.getItem("token");
      const register_step = await AsyncStorage.getItem("register_step");

      const storedLanguage = await AsyncStorage.getItem("language");
      if (register_step == 2) {
        setInitialRoute("SignupDocuments");
      } else if (register_step == 3) {
        setInitialRoute("SignupGoals");
      } else if (storedToken && storedLanguage && register_step == 5) {
        setInitialRoute("HomeScreen");
      } else if (storedToken == null && register_step == 1) {
        setInitialRoute("LoginScreen");
      } else {
        setInitialRoute("RoleSelection");
      }
    } catch (error) {
      console.error("Error reading data from AsyncStorage:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View
        style={tw`flex-1 justify-center items-center bg-white`}
        backgroundColor="#001F3F"
      >
        <Text
          style={tw`text-15px text-white font-medium font-oswald_medium ml-15px mb-12px`}
        >
          {"Language is updating. Please wait..."}
        </Text>
        <ActivityIndicator size="large" color="#00BFFF" />
      </View>
    );
  }

  return (
    <Provider store={store}>
      <RoleProvider>
        <AppNavigator initialRoute={initialRoute} />
      </RoleProvider>
    </Provider>
  );
}
