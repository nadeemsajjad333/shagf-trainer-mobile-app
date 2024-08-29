import { ActivityIndicator, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useContext, useEffect, useState } from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import tailwind from 'twrnc'
import SessionCard from '../components/SessionCard'
import Nav from '../components/Nav'
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native'
import CodeCard from '../components/CodeCard';
import HeaderHome from '../components/HeaderHome';
import { LanguageContext } from '../context/LanguageContext'

const HomeScreen = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);

  const [token, setToken] = useState(null);
  const [name, setName] = useState(null);
  const [code, setCode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionData, setSessionData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [sessionStatus, setSessionStatus] = useState(sessionData?.status || '');

  const fetchData = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const storedName = await AsyncStorage.getItem('name');
      const storedCode = await AsyncStorage.getItem('code');

      if (storedToken) {
        setToken(storedToken);
      }

      if (storedName) {
        setName(storedName);
      }

      if (storedCode) {
        setCode(storedCode);
      }

      const response = await fetch('https://dev74.codegreen.technology/nawat/api/public/api/service-provider/next-session', {
        headers: {
          Authorization: `Bearer ${storedToken}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'ok') {
          // console.log(data.data);
          setSessionData(data.data);
          setSessionStatus(data.data.status);
        } else {
          setSessionData(null);
          //console.error(data.message);
        }
      } else {
        console.error('Failed to fetch session data:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching session data:', error);
    } finally {
      setLoading(false); // Update loading state once data is fetched
      setRefreshing(false); // Set refreshing to false after fetching data
    }
  };

  useEffect(() => {
    fetchData();
  }, [sessionStatus]);

  const onRefresh = async () => {
    setRefreshing(true); // Set refreshing to true when fetching data
    await fetchData(); // Call fetchData function when refreshing
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#114567', '#001A3D']}
        style={[tailwind`h-full pt-15`, styles.gradient]}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#0A3356']} // Customize loading indicator color
              tintColor={'#0A3356'} // Customize loading indicator color
            />
          }>
          <HeaderHome name={name} />

          <CodeCard code={code} />

          <View>
            <View style={tailwind`mt-10 ml-5 mr-5 flex-row justify-between items-center`}>
              <Text style={tailwind`text-white text-xl`}>{translations[language]?.page32?.translations?.title3 || 'Sessions'}</Text>
              <TouchableOpacity onPress={() => navigation.navigate('BookingScreen')}>
                <Text style={tailwind`text-white`}>{translations[language]?.page32?.translations?.link1 || 'View All'}</Text>
              </TouchableOpacity>
            </View>
            {loading ? (
              <ActivityIndicator size="large" color="white" />
            ) : (
              sessionData ? (
                <View>
                  <SessionCard
                    sessionData={sessionData}
                    sessionStatus={sessionStatus}
                    setSessionStatus={setSessionStatus}
                  />
                </View>
              ) : (
                <View style={[tailwind`m-5 p-5 rounded-md mb-25`, { backgroundColor: '#041F37' }]}>
                  <Text style={tailwind`text-l text-white`}>No Upcoming Sessions</Text>
                </View>
              )
            )}
          </View>

          <View style={tailwind`mb-25`}></View>
        </ScrollView>

      </LinearGradient>
      <Nav />
    </View>
  )
}

export default HomeScreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 0, // Ensure no unintended padding at the top
    marginTop: 0, // Ensure no unintended margin at the top
  },
})
