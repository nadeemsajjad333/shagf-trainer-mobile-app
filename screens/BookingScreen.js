import { ActivityIndicator, Button, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useContext, useEffect, useState } from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import tailwind from 'twrnc'
import { Feather } from '@expo/vector-icons';
import SessionCard from '../components/SessionCard'
import Nav from '../components/Nav'
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { LanguageContext } from '../context/LanguageContext';

const BookingScreen = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);

  const [searchDate, setSearchDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [sessionData, setSessionData] = useState(null);
  const [mode, setMode] = useState('date');
  const [show, setShow] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onChange = (event, selectedDate) => {
    const currentDate = selectedDate;
    setShow(false);
    setSearchDate(currentDate);
  };

  const showMode = (currentMode) => {
    setShow(true);
    setMode(currentMode);
  };

  const showDatepicker = () => {
    showMode('date');
  };

  const showTimepicker = () => {
    showMode('time');
  };

  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const fetchSessionData = async () => {
    setLoading(true);
    try {
      const storedToken = await AsyncStorage.getItem('token');
      if (storedToken) {
        const response = await fetch('https://dev74.codegreen.technology/nawat/api/public/api/service-provider/sessions?date=' + searchDate, {
          headers: {
            Authorization: `Bearer ${storedToken}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.status == 'ok') {
            //console.error(data.data);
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
  }, [searchDate]);


  const onRefresh = async () => {
    setRefreshing(true); // Set refreshing to true when fetching data
    await fetchSessionData(); // Call fetchData function when refreshing
  };

  return (
    <SafeAreaView>
      <LinearGradient
        colors={['#114567', '#001A3D']}
        style={[tailwind`h-full`, styles.gradient]}
      >
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#0A3356']} // Customize loading indicator color
              tintColor={'#0A3356'} // Customize loading indicator color
            />
          }
        >
          <View style={tailwind`mt-15 ml-5 mr-5 flex-row justify-between items-center`}>
            <TouchableOpacity onPress={() => navigation.navigate('HomeScreen')}>
              <Feather name={language == 'ar' ? "arrow-right" : "arrow-left"} size={24} color="white" style={[tailwind`p-2 rounded-md`, { borderColor: '#557890', backgroundColor: '#557890' }]} />
            </TouchableOpacity>
            <View>
              <Text style={tailwind`text-white`}>{translations[language]?.page32?.translations?.title3 || 'Sessions'}</Text>
            </View>
            <View>

            </View>
          </View>


          <View style={tailwind`mt-10 ml-5 mr-5`}>
            <Text style={tailwind`text-white mb-2`}>{translations[language]?.page32?.translations?.label5 || 'Date'}</Text>
            <TouchableOpacity onPress={showDatepicker}>
              <TextInput
                style={[tailwind`px-4 py-3 text-white rounded-md border-2`, styles.input, { textAlign: language === 'ar' ? 'right' : 'left' }]}
                placeholder={formatDate(searchDate)}
                placeholderTextColor="#6B7D8E"
                editable={false}
              />
              <Feather name="calendar" size={24} color="#6B7D8E" style={tailwind`absolute right-4 top-3`} />
            </TouchableOpacity>
            {show && (
              <DateTimePicker
                testID="dateTimePicker"
                value={searchDate}
                mode={mode}
                is24Hour={true}
                onChange={onChange}
              />
            )}
          </View>
          <View>
            {loading ? (
              <ActivityIndicator size="large" color="white" style={tailwind`m-10`} />
            ) : (
              sessionData.map((session, index) => (
                <SessionCard key={index} sessionData={session} sessionStatus={session.status} />
              ))
            )}
          </View>


        </ScrollView>

      </LinearGradient>
      <Nav />
    </SafeAreaView>
  )
}

export default BookingScreen

const styles = StyleSheet.create({
  codeContainer: {
    backgroundColor: 'rgba(51, 185, 120, 0.65)'
  },
  input: {
    borderColor: '#0E6AAD',
    backgroundColor: '#041F37'
  }
})