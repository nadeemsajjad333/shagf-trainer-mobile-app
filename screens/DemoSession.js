import React, { useContext, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View, Image, Platform, TextInput, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import tailwind from 'twrnc';
import { Feather } from '@expo/vector-icons';
import Nav from '../components/Nav';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { LanguageContext } from '../context/LanguageContext';
import {API_BASE_URL} from '../env.json'
import { useDispatch, useSelector } from 'react-redux';
import { MainButton } from '../components/Button';
import moment from 'moment';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DemoSession = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);
  const [startDate, setStartDate] = useState(null);
  const [mode, setMode] = useState('date');
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loader, setloader] = useState(false)


    const [startTime, setStartTime] = useState(null); // 9:00 AM
    const [showStartPicker, setShowStartPicker] = useState(false);
  


  const onStartDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || startDate;
    setShowStartDatePicker(false);
    setStartDate(currentDate);
  };



  const showStartDatepicker = () => {    
    setShowStartDatePicker(true);
    setMode('date');

  };

 

  const formatDate = (date) => {
    return date?.toISOString()?.split('T')[0];
  };
  const formatTime = (date) => {
    return date?.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };


 

  const onRefresh = async () => {
    setRefreshing(true);
    setRefreshing(false);
  };



  

const scheduleDemoSession = async () => {

const date = moment(startDate).format('YYYY-MM-DD');
const time = moment(startTime).format('HH:mm:ss');
const token = await AsyncStorage.getItem('token');


    if(!startDate || !startTime){
      Alert.alert('Error','please choose meeting date and time')
        return false;
    } else {
      setloader(true);
    const payload = {
      start_time: time,
      start_date:date,
    };
    
    try {
      const response = await fetch(
        `${API_BASE_URL}service-provider/book-demo-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );
      const data = await response.json();
      if(data.status==200){
        Alert.alert('Session Scheduled',data.message);
      }else{
        Alert.alert('Error' , 'Something went wrong ');

      }
      console.log(' Meeting Created : ', data);
      setloader(false)
    } catch (error) {
      setloader(false)
      console.log(" Meeting Created  : ", error);
      
      // await AsyncStorage.removeItem('register_step');
    }
}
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
              <Text style={tailwind`text-white`}>{translations[language]?.page32?.translations?.title34 || 'Demo Session'}</Text>
            </View>
            <View></View>
          </View>

          <View style={tailwind`mt-5 ml-5 mr-5`}>
          <View style={tailwind`flex-row justify-center`}>
            <Text style={tailwind`text-white text-xl mb-7`}>{translations[language]?.page32?.translations?.label100 || 'Schedule Demo Session'}</Text>
          </View>

             
          <View style={tailwind`mb-4 items-center`}>
            <View style={tailwind`w-[100%] h-50 relative items-center justify-center`}
            >
              <Image
                source={require('../assets/images/demo.jpg')}
                style={tailwind`w-[98%] h-50 rounded-xl`}
                resizeMode="cover"
              />
            </View>
          </View>

            <View style={tailwind`flex-row justify-between w-full mb-4`}>

              <View style={tailwind`w-full`}>
                <View style={tailwind`flex-row`}><Text style={tailwind`text-white mb-4`}>{translations[language]?.page32?.translations?.label100 || 'Choose Date'}</Text></View>
                <TouchableOpacity onPress={showStartDatepicker} >
                  <TextInput
                    style={[tailwind`px-4 py-3 text-white rounded-md border-2`, styles.input, { flex: 1, marginRight: 5, textAlign: language === 'ar' ? 'right' : 'left' }]}
                    placeholder={'Choose date'}
                    // placeholder={formatDate(startDate)}

                    value={formatDate(startDate)}
                    placeholderTextColor="#6B7D8E"
                    editable={false}
                    pointerEvents="none"
                  />
                  <Feather name="calendar" size={24} color="#6B7D8E" style={tailwind`absolute right-4 top-3.5`} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={tailwind`flex-row justify-between w-full mb-6`}>

              <View style={tailwind`w-full`}>
                <View style={tailwind`flex-row`}><Text style={tailwind`text-white mb-4`}>{translations[language]?.page32?.translations?.label100 || 'Choose Time'}</Text></View>
                <TouchableOpacity onPress={() => setShowStartPicker(true)} >
                  <TextInput
                    style={[tailwind`px-4 py-3 text-white rounded-md border-2`, styles.input, { flex: 1, marginRight: 5, textAlign: language === 'ar' ? 'right' : 'left' }]}
                    placeholder={'Choose time'}
                    // placeholder={formatDate(startDate)}

                    value={formatTime(startTime)}
                    placeholderTextColor="#6B7D8E"
                    editable={false}
                    pointerEvents="none"
                  />
                  <Feather name="calendar" size={24} color="#6B7D8E" style={tailwind`absolute right-4 top-3.5`} />
                </TouchableOpacity>
              </View>
            </View>

              {/* Start date Picker */}
              {showStartPicker && (
                <DateTimePicker
                  value={startTime|| new Date()}
                  mode="time"
                  is24Hour={false}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(event, selectedTime) => {
                    setShowStartPicker(false);
                    if (selectedTime) setStartTime(selectedTime);
                  }}
                />
              )}

              {/* start time Picker */}
            {showStartDatePicker && (
              <DateTimePicker
                testID="dateTimePicker"
                value={startDate || new Date()}
                mode={mode}
                is24Hour={true}
                display="default"
                design="material"
                onChange={onStartDateChange}
              />
            )}
            
          </View>

          
        </ScrollView>
        <View style={tailwind`absolute w-full bottom-16`}>
            <MainButton loading={loader} txt='Schedule' onPress={scheduleDemoSession} />
        </View>

      </LinearGradient>
      <Nav />
    </View>
  );
};

export default DemoSession;

const styles = StyleSheet.create({
  codeContainer: {
    backgroundColor: 'rgba(51, 185, 120, 0.65)'
  },
  input: {
    borderColor: '#0E6AAD',
    backgroundColor: '#041F37'
  }
});
