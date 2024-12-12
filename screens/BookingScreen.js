import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import tailwind from 'twrnc';
import { Feather } from '@expo/vector-icons';
import SessionCard from '../components/SessionCard';
import Nav from '../components/Nav';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { LanguageContext } from '../context/LanguageContext';
import {API_BASE_URL} from '../env.json'

const BookingScreen = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);

  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [sessionData, setSessionData] = useState(null);
  const [mode, setMode] = useState('date');
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sessionStatus, setSessionStatus] = useState(sessionData?.status || '');

  const onStartDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || startDate;
    setShowStartDatePicker(false);
    setStartDate(currentDate);
  };

  const onEndDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || endDate;
    setShowEndDatePicker(false);
    setEndDate(currentDate);
  };

  const showStartDatepicker = () => {
    setShowStartDatePicker(true);
    setMode('date');
  };

  const showEndDatepicker = () => {
    setShowEndDatePicker(true);
    setMode('date');
  };

  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const fetchSessionData = async () => {
    setLoading(true);
    try {
      const storedToken = await AsyncStorage.getItem('token');
      if (storedToken) {
        const response = await fetch(`${API_BASE_URL}service-provider/sessions?date=${formatDate(startDate)}&end_date=${formatDate(endDate)}`, {
          headers: {
            Authorization: `Bearer ${storedToken}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.status == 'ok') {
            setSessionData(data.data);
          } else {
            console.error(data.message);
          }
        } else {
          console.error('Failed to fetch session data:', response.statusText);
        }
      }
    } catch (error) {
      console.error('Error fetching session data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSessionData();
  }, [endDate, sessionStatus]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchSessionData();
  };

  return (
    <View>
      <LinearGradient
        colors={['#114567', '#001A3D']}
        style={[tailwind`h-full pt-15`, styles.gradient]}
      >
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#00BFFF']} // Customize loading indicator color
              tintColor={'#00BFFF'} // Customize loading indicator color
              progressBackgroundColor="#001F3F" // Deep navy blue background
            />
          }
        >
          <View style={tailwind`ml-5 mr-5 flex-row justify-between items-center`}>
            <TouchableOpacity onPress={() => navigation.navigate('HomeScreen')}>
              <Feather name={language == 'ar' ? "arrow-right" : "arrow-left"} size={24} color="white" style={[tailwind`p-2 rounded-md`, { borderColor: '#557890', backgroundColor: '#557890' }]} />
            </TouchableOpacity>
            <View>
              <Text style={tailwind`text-white`}>{translations[language]?.page32?.translations?.title3 || 'Sessions'}</Text>
            </View>
            <View></View>
          </View>

          <View style={tailwind`mt-10 ml-5 mr-5`}>

            <View style={tailwind`flex-row justify-between w-full`}>

              <TouchableOpacity onPress={showStartDatepicker} style={tailwind`w-1/2`}>
                <View style={tailwind`flex-row`}><Text style={tailwind`text-white mb-2`}>{translations[language]?.page32?.translations?.label10 || 'Date From'}</Text></View>
                <TextInput
                  style={[tailwind`px-4 py-3 text-white rounded-md border-2`, styles.input, { flex: 1, marginRight: 5, textAlign: language === 'ar' ? 'right' : 'left' }]}
                  placeholder={formatDate(startDate)}
                  placeholderTextColor="#6B7D8E"
                  editable={false}
                  pointerEvents="none"
                />
                <Feather name="calendar" size={24} color="#6B7D8E" style={tailwind`absolute right-4 top-8`} />
              </TouchableOpacity>
              <TouchableOpacity onPress={showEndDatepicker} style={tailwind`w-1/2`}>
                <View style={tailwind`flex-row`}><Text style={tailwind`text-white mb-2`}>{translations[language]?.page32?.translations?.label11 || 'Date To'}</Text></View>
                <TextInput
                  style={[tailwind`px-4 py-3 text-white rounded-md border-2`, styles.input, { flex: 1, marginLeft: 5, textAlign: language === 'ar' ? 'right' : 'left' }]}
                  placeholder={formatDate(endDate)}
                  placeholderTextColor="#6B7D8E"
                  editable={false}
                  pointerEvents="none"
                />
                <Feather name="calendar" size={24} color="#6B7D8E" style={tailwind`absolute right-4 top-8`} />
              </TouchableOpacity>
            </View>
            {showStartDatePicker && (
              <DateTimePicker
                testID="dateTimePicker"
                value={startDate}
                mode={mode}
                is24Hour={true}
                display="default"
                onChange={onStartDateChange}
              />
            )}
            {showEndDatePicker && (
              <DateTimePicker
                testID="dateTimePicker"
                value={endDate}
                mode={mode}
                is24Hour={true}
                display="default"
                onChange={onEndDateChange}
              />
            )}
          </View>

          <View>
            {loading ? (
              <ActivityIndicator size="large" color="white" style={tailwind`m-10`} />
            ) : (
              sessionData.map((session, index) => (
                <SessionCard key={index} sessionData={session} sessionStatus={session.status} setSessionStatus={setSessionStatus} />
              ))
            )}
          </View>
          <View style={tailwind`mb-25`}></View>
        </ScrollView>

      </LinearGradient>
      <Nav />
    </View>
  );
};

export default BookingScreen;

const styles = StyleSheet.create({
  codeContainer: {
    backgroundColor: 'rgba(51, 185, 120, 0.65)'
  },
  input: {
    borderColor: '#0E6AAD',
    backgroundColor: '#041F37'
  }
});
