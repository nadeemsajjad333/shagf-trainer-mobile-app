import React, { useContext, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, Alert } from 'react-native';
import Modal from 'react-native-modal';
import tailwind from 'twrnc';
import { Feather } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LanguageContext } from '../context/LanguageContext';
import * as Location from 'expo-location';
import { useDispatch } from 'react-redux';
import { setApiCall, setIsModalVisible, setmodalTextOnAppStartup } from '../slices/navSlice';
import { API_BASE_URL } from '../env.json';
import Theme from '../utils/Theme';
import { clearCurrentSession, setCurrentSession } from '../slices/sessionsSlice';
import * as Linking from 'expo-linking';
import { AppState } from 'react-native';

const UpdateStatusModal = ({ sessionId, setSessionStatus, tModal, sessionData, sessionStatus }) => {
  const { language, translations, updateSessionState } = useContext(LanguageContext);

  const [selectedValue, setSelectedValue] = useState('');
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [canProceed, setCanProceed] = useState(false);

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
    runLocationGate();

    const subscription = AppState.addEventListener(
      "change",
      (nextState) => {
        if (nextState === "active") {
          console.log("App returned to foreground → rechecking permissions");
          runLocationGate();
        }
      }
    );

    return () => subscription.remove();
  }, []);

  const toggleModal = () => {
    tModal();
  };

  const runLocationGate = async () => {
    try {
      /* --------------------------------
       * 1. FOREGROUND PERMISSION
       * -------------------------------- */
      let fg = await Location.getForegroundPermissionsAsync();
      console.log('[UpdateStatusModal] Foreground permission status:', fg);
      if (fg.status !== 'granted') {
        if (fg.canAskAgain) {
          fg = await Location.requestForegroundPermissionsAsync();
        }

        if (fg.status !== 'granted') {
          Alert.alert(
            'Location Permission Required',
            'Please allow location access to continue.',
            fg.canAskAgain
              ? [{ text: 'OK' }]
              : [
                { text: 'Open Settings', onPress: () => Linking.openSettings() },
                { text: 'Cancel', style: 'cancel' },
              ]
          );

          setCanProceed(false);
          return;
        }
      }

      /* --------------------------------
       * 2. BACKGROUND PERMISSION
       * -------------------------------- */
      let bg = await Location.getBackgroundPermissionsAsync();

      if (bg.status !== 'granted') {
        if (Platform.OS === 'android') {
          bg = await Location.requestBackgroundPermissionsAsync();

          if (bg.status !== 'granted') {
            Alert.alert(
              'Background Location Required',
              'Please allow background location to track your session.',
              [{ text: 'OK' }]
            );
            setCanProceed(false);
            return;
          }
        } else {
          // iOS → must go to app settings
          Alert.alert(
            'Allow Location “Always”',
            'Please set location access to “Always” for this app.',
            [
              { text: 'Open Settings', onPress: () => Linking.openSettings() },
              { text: 'Cancel', style: 'cancel' },
            ]
          );
          setCanProceed(false);
          return;
        }
      }

      /* --------------------------------
       * 3. LOCATION SERVICES (GPS)
       * -------------------------------- */
      const gpsEnabled = await Location.hasServicesEnabledAsync();
      console.log('[UpdateStatusModal] GPS enabled:', gpsEnabled);

      if (!gpsEnabled) {
        if (Platform.OS === 'android') {
          Alert.alert(
            'Location Services Off',
            'Please enable location services (GPS).',
            [
              {
                text: 'Open Location Settings',
                onPress: () => Linking.sendIntent?.('android.settings.LOCATION_SOURCE_SETTINGS'),
              },
              { text: 'Cancel', style: 'cancel' },
            ]
          );
        } else {
          // iOS limitation
          Alert.alert(
            'Location Services Off',
            'Enable Location Services from:\nSettings → Privacy & Security → Location Services',
            [{ text: 'OK' }]
          );
        }

        setCanProceed(false);
        return;
      }

      /* --------------------------------
       * 4. GET CURRENT LOCATION
       * -------------------------------- */
      console.log('[UpdateStatusModal] Fetching location...');
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      console.log('[UpdateStatusModal] Location:', loc);
      setLocation(loc);
      setCanProceed(true);
      setErrorMsg(null);

    } catch (err) {
      console.error('[UpdateStatusModal] Error:', err);
      setErrorMsg('Location check failed');
      setCanProceed(false);
    }
  };

  const updateSessionStatus = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('Token not found');
      }

      if (selectedValue === '' || selectedValue === null) {
        setLoading(false);
        Alert.alert(
          translations[language]?.page31?.translations?.alert3 || 'Error',
          translations[language]?.page31?.translations?.button12 || 'Please select the session status!',
          [{ text: translations[language]?.page31?.translations?.alert1 || 'Ok' }]
        );
        return;
      }

      // Prepare body
      const bodyData = {
        session_id: sessionId,
        status: selectedValue,
        language: language,
        latlong: location,
      };

      console.log('Request body:', JSON.stringify(bodyData, null, 2));

      const response = await fetch(
        `${API_BASE_URL}service-provider/update-session-status`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(bodyData)
        }
      );

      console.log('Response status:', response.status);

      const data = await response.json();
      console.log('Response body:', JSON.stringify(data, null, 2));

      if (data.status === 'ok') {
        dispatch(setApiCall(selectedValue));
        setSessionStatus(selectedValue);

        // ✅ START / STOP live tracking logic
        if (sessionStatus === 'enroute' && selectedValue !== 'enroute') {
          // user is leaving enroute → STOP tracking
          dispatch(clearCurrentSession());
        }

        if (selectedValue === 'enroute') {
          // user is entering enroute → START tracking
          dispatch(
            setCurrentSession({
              id: sessionId,
              status: 'enroute',
              data: sessionData,
            })
          );
        }

        setLoading(false);
        toggleModal();

        if (selectedValue === 'completed') {
          updateSessionState({
            completedSessionId: sessionData?.id || null,
            productNameAr: sessionData?.order?.orderitems[0]?.product.title_ar || null,
            productNameEn: sessionData?.order?.orderitems[0]?.product.title || null,
            customerName: sessionData?.order?.name || null,
            date: sessionData?.date || null,
            time: sessionData?.time || null,
          });
          dispatch(setmodalTextOnAppStartup(false));
          console.log("Session data setup on update status to complete.");
          HandleAddNotesModalVisibility();
        }

      } else {
        setLoading(false);
        Alert.alert(
          translations[language]?.page31?.translations?.alert3 || 'Error',
          data.message,
          [{ text: translations[language]?.page31?.translations?.alert1 || 'Ok' }]
        );
      }

    } catch (error) {
      console.error('Error in updateSessionStatus:', error);
      setLoading(false);
      Alert.alert("Error", error.message || "Something went wrong");
    }
  };


  // The below function saves the sessionID in async storage and if session status = completed then shows the Add Notes Modal
  let HandleAddNotesModalVisibility = async () => {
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
          <Text style={tailwind`text-lg font-bold text-white text-center mb-4`}>{translations[language]?.page32?.translations?.button1 || 'Update Status'}</Text>
          <TouchableOpacity onPress={toggleModal}><Feather name="x" size={24} color="#B3B3B3" /></TouchableOpacity>
        </View>


        <Picker
          selectedValue={selectedValue}
          onValueChange={(itemValue, itemIndex) => setSelectedValue(itemValue)}
          style={[tailwind`px-4 py-3 text-white rounded-md border-2 mt-1`, styles.input, Platform.OS === 'ios' && styles.iosPicker]}
          itemStyle={styles.pickerItem}
          dropdownIconColor="#fff" // Sets the color of the dropdown icon
        >
          <Picker.Item label={translations[language]?.page32?.translations?.placeholder1 || 'Select an option'} value="" />
          <Picker.Item value="enroute" label={translations[language]?.page32?.translations?.option1 || "Enroute"} />
          <Picker.Item value="arrived" label={translations[language]?.page32?.translations?.option2 || "Arrived"} />
          <Picker.Item value="completed" label={translations[language]?.page32?.translations?.option3 || "Completed"} />
        </Picker>

        <TouchableOpacity disabled={!canProceed || loading} onPress={updateSessionStatus} style={[tailwind`px-4 py-4 rounded-md border-2 border-white m-5`, styles.button]}>
          {loading ? (
            <ActivityIndicator size="small" color={Theme.COLORS.WHITE} />
          ) : (
            <Text style={tailwind`text-white text-center`}>{translations[language]?.page32?.translations?.button1 || 'Update Status'}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default UpdateStatusModal;

const styles = StyleSheet.create({
  modal: {
    backgroundColor: '#0A3356'
  },
  input: {
    borderColor: '#0E6AAD',
    backgroundColor: '#041F37'
  },
  iosPicker: {
    color: 'white',
  },
  pickerItem: {
    color: 'white', // Picker item text color
  }
});
