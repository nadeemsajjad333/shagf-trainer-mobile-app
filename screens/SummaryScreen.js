import { ActivityIndicator, Button, Image, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useContext, useEffect, useState } from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import tailwind from 'twrnc'
import { Feather } from '@expo/vector-icons';
import Nav from '../components/Nav'
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LanguageContext } from '../context/LanguageContext';

const SummaryScreen = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);

  const [searchDate, setSearchDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [summaryData, setSummaryData] = useState(null);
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

  const fetchData = async () => {
    setLoading(true);
    try {
      const storedToken = await AsyncStorage.getItem('token');
      if (storedToken) {
        const response = await fetch('https://dev74.codegreen.technology/nawat/api/public/api/service-provider/summary?date=' + searchDate, {
          headers: {
            Authorization: `Bearer ${storedToken}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.status == 'ok') {
            //console.error(data.data);
            setSummaryData(data.data);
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
    fetchData();
  }, [searchDate]);

  const onRefresh = async () => {
    setRefreshing(true); // Set refreshing to true when fetching data
    await fetchData(); // Call fetchData function when refreshing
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
            <TouchableOpacity onPress={() => navigation.navigate('ProfileScreen')}>
              <Feather name={language == 'ar' ? "arrow-right" : "arrow-left"} size={24} color="white" style={[tailwind`p-2 rounded-md`, { borderColor: '#557890', backgroundColor: '#557890' }]} />
            </TouchableOpacity>
            <View>
              <Text style={tailwind`text-white`}>{translations[language]?.page33?.translations?.label2 || 'Summary'}</Text>
            </View>
            <View>

            </View>
          </View>

          <View style={tailwind`mt-10 ml-5 mr-5`}>
            <Text style={tailwind`text-white mb-2`}>{translations[language]?.page32?.translations?.label5 || 'Date'}</Text>
            <TouchableOpacity onPress={showDatepicker}>
              <TextInput
                style={[tailwind`px-4 py-3 text-white rounded-md border-2`, styles.input, styles.input, { textAlign: language === 'ar' ? 'right' : 'left' }]}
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
          <View style={tailwind`flex-row flex-wrap  justify-center items-center m-5`}>
            {loading ? (
              <ActivityIndicator size="large" color="white" style={tailwind`m-10`} />
            ) : (
              <React.Fragment>
                <View style={[tailwind`p-4 m-1 rounded-md`, styles.card]}>
                  <Text style={tailwind`text-white text-center`}>{translations[language]?.page34?.translations?.label1 || 'Total Booked Sessions'}</Text>
                  <Text style={tailwind`text-white text-center text-5xl mt-2`}>{summaryData?.scheduled}</Text>
                </View>
                <View style={[tailwind`p-4 m-1 rounded-md`, styles.card]}>
                  <Text style={tailwind`text-white text-center`}>{translations[language]?.page34?.translations?.label2 || 'Total Delivered Sessions'}</Text>
                  <Text style={tailwind`text-white text-center text-5xl mt-2`}>{summaryData?.completed}</Text>
                </View>
                <View style={[tailwind`p-4 m-1 rounded-md`, styles.card]}>
                  <Text style={tailwind`text-white text-center`}>{translations[language]?.page34?.translations?.label3 || 'Total Confirmed Sessions'}</Text>
                  <Text style={tailwind`text-white text-center text-5xl mt-2`}>{summaryData?.confirmed}</Text>
                </View>
                <View style={[tailwind`p-4 m-1 rounded-md`, styles.card]}>
                  <Text style={tailwind`text-white text-center`}>{translations[language]?.page34?.translations?.label4 || 'Total Cancelled'}</Text>
                  <Text style={tailwind`text-white text-center text-5xl mt-2`}>{summaryData?.cancelled}</Text>
                </View>
              </React.Fragment>
            )}
          </View>
        </ScrollView>

      </LinearGradient>
      <Nav />
    </SafeAreaView>
  )
}

export default SummaryScreen

const styles = StyleSheet.create({
  input: {
    borderColor: '#0E6AAD',
    backgroundColor: '#041F37'
  },
  card: {
    backgroundColor: '#041F37',
    width: "45%",
    height: 120
  },
})