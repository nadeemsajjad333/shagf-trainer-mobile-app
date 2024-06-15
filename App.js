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
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';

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
