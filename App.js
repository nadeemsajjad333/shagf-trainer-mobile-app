import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { store } from './store';
import LoginScreen from './screens/LoginScreen';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import tailwind from 'twrnc';
import 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './screens/HomeScreen';
import BookingScreen from './screens/BookingScreen';
import ProfileScreen from './screens/ProfileScreen';
import SlotsScreen from './screens/SlotsScreen';
import SummaryScreen from './screens/SummaryScreen';

export default function App() {
  const Stack = createStackNavigator();

  return (
    <Provider store={store}>
      <NavigationContainer>
      <View style={{ flex: 1, backgroundColor: '#041F37' }}>
      <StatusBar style="light" backgroundColor="#041F37" />
      <KeyboardAvoidingView 
            style={tailwind`flex-1`} 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? -80 : 0}
        >
          <Stack.Navigator>
            <Stack.Screen name="LoginScreen" component={LoginScreen} options={{headerShown: false}} />
            <Stack.Screen name="HomeScreen" component={HomeScreen} options={{headerShown: false}} />
            <Stack.Screen name="BookingScreen" component={BookingScreen} options={{headerShown: false}} />
            <Stack.Screen name="ProfileScreen" component={ProfileScreen} options={{headerShown: false}} />
            <Stack.Screen name="SummaryScreen" component={SummaryScreen} options={{headerShown: false}} />
            <Stack.Screen name="SlotsScreen" component={SlotsScreen} options={{headerShown: false}} />
          </Stack.Navigator>
      </KeyboardAvoidingView>
      </View>
      </NavigationContainer>
    </Provider>
    
  );
}
