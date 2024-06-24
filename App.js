import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { store } from './store';
import LoginScreen from './screens/LoginScreen';
import { Alert, KeyboardAvoidingView, Platform, View } from 'react-native';
import tailwind from 'twrnc';
import 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './screens/HomeScreen';
import BookingScreen from './screens/BookingScreen';
import ProfileScreen from './screens/ProfileScreen';
import SlotsScreen from './screens/SlotsScreen';
import SummaryScreen from './screens/SummaryScreen';
import LanguageSelection from './screens/LanguageScreen';
import { LanguageProvider } from './context/LanguageContext';
import { useEffect, useState, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';

import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function handleRegistrationError(errorMessage) {
  alert(errorMessage);
  throw new Error(errorMessage);
}

async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      handleRegistrationError('Permission not granted to get push token for push notification!');
      return;
    }
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
    if (!projectId) {
      handleRegistrationError('Project ID not found');
    }
    try {
      const pushTokenString = (
        await Notifications.getExpoPushTokenAsync({
          projectId,
        })
      ).data;
      console.log(pushTokenString);
      return pushTokenString;
    } catch (e) {
      handleRegistrationError(`${e}`);
    }
  } else {
    handleRegistrationError('Must use physical device for push notifications');
  }
}

async function saveTokenToAsyncStorage(token) {
  try {
    await AsyncStorage.setItem('expoPushToken', token);
  } catch (error) {
    console.error('Failed to save the push token to AsyncStorage', error);
  }
}

async function getTokenFromAsyncStorage() {
  try {
    const token = await AsyncStorage.getItem('expoPushToken');
    return token;
  } catch (error) {
    console.error('Failed to get the push token from AsyncStorage', error);
    return null;
  }
}

async function updateTokenOnServer(newToken) {
  const storedToken = await AsyncStorage.getItem('token');
  try {
    if (storedToken) {
      await fetch('https://dev74.codegreen.technology/nawat/api/public/api/service-provider/update-expo-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${storedToken}`
        },
        body: JSON.stringify({ token: newToken, device: Platform.OS }),
      });
    }

  } catch (error) {
    console.error('Failed to update the token on the server', error);
  }
}


export default function App() {
  const Stack = createStackNavigator();
  const [initialRoute, setInitialRoute] = useState('LanguageSelection'); // Default initial route

  useEffect(() => {
    // Check AsyncStorage for token
    const checkToken = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const storedLanguage = await AsyncStorage.getItem('language');
        if (token && storedLanguage) {
          // Token exists, navigate to HomeScreen
          setInitialRoute('HomeScreen');
        } else {
          // Token does not exist, navigate to LoginScreen
          setInitialRoute('LoginScreen');
        }
      } catch (error) {
        alert('Error checking token:', error);
        // Navigate to LanguageSelection or handle error as per your app's requirements
        setInitialRoute('LanguageSelection');
      }
    };

    checkToken();
  }, []);

  const [expoPushToken, setExpoPushToken] = useState('');
  const [notification, setNotification] = useState(undefined);
  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    const managePushToken = async () => {
      const storedToken = await getTokenFromAsyncStorage();
      const currentToken = await registerForPushNotificationsAsync();

      if (storedToken === currentToken) {
        setExpoPushToken(storedToken);
      } else {
        setExpoPushToken(currentToken);
        await saveTokenToAsyncStorage(currentToken);
        await updateTokenOnServer(currentToken);
      }
    };

    managePushToken().catch(error => setExpoPushToken(`${error}`));

    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      setNotification(notification);
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log(response);
    });

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  return (
    <Provider store={store}>
      <LanguageProvider>
        <NavigationContainer>
          <View style={{ flex: 1, backgroundColor: '#041F37' }}>
            <StatusBar style="light" backgroundColor="#041F37" />
            <KeyboardAvoidingView
              style={tailwind`flex-1`}
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              keyboardVerticalOffset={Platform.OS === 'ios' ? -100 : 0}
            >
              <Stack.Navigator initialRouteName={initialRoute}>
                <Stack.Screen name="LanguageSelection" options={{ headerShown: false }} component={LanguageSelection} />
                <Stack.Screen name="LoginScreen" component={LoginScreen} options={{ headerShown: false }} />
                <Stack.Screen name="ForgotPasswordScreen" component={ForgotPasswordScreen} options={{ headerShown: false }} />
                <Stack.Screen name="HomeScreen" component={HomeScreen} options={{ headerShown: false }} />
                <Stack.Screen name="BookingScreen" component={BookingScreen} options={{ headerShown: false }} />
                <Stack.Screen name="ProfileScreen" component={ProfileScreen} options={{ headerShown: false }} />
                <Stack.Screen name="SummaryScreen" component={SummaryScreen} options={{ headerShown: false }} />
                <Stack.Screen name="SlotsScreen" component={SlotsScreen} options={{ headerShown: false }} />
              </Stack.Navigator>
            </KeyboardAvoidingView>
          </View>
        </NavigationContainer>
      </LanguageProvider>

    </Provider>

  );
}
