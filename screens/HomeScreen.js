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
import AddNotesModal from "../modals/AddNotesModal";
import { useDispatch, useSelector } from "react-redux";
import Modal from "react-native-modal";
import {
  selectIsModalVisible,
  toggleModalVisibility,
  setIsModalVisible,
} from "../slices/navSlice";
import { API_BASE_URL } from "../env.json";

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
  const isModalVisible = useSelector(selectIsModalVisible);
  const dispatch = useDispatch();

  // Completed Session Data
  const [sessionState, setSessionState] = useState({
    completedSessionId: null,
    productNameAr: null,
    productNameEn: null,
    customerName: null,
    date: null,
    time: null,
  });

  const toggleModal = () => {
    dispatch(toggleModalVisibility());
  };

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

      const response = await fetch(
        `${API_BASE_URL}service-provider/next-session`,
        {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'ok') {
          // console.log("Next session Data: ", JSON.stringify(data.data));
          setSessionData(data.data);
          setSessionStatus(data.data.status);
        } else {
          setSessionData(null);
          //console.error(data.message);
        }
      } else {
        console.error('Failed to fetch session data:', response.status);
      }
    } catch (error) {
      console.error('Error fetching session data:', error);
    } finally {
      setLoading(false); // Update loading state once data is fetched
      setRefreshing(false); // Set refreshing to false after fetching data
    }
  };

  const showAddNotesModal = async () => {
    try {
      const keys = [
        "completedSessionId",
        "productNameAr",
        "productNameEn",
        "customerName",
        "date",
        "time",
      ];

      const data = await AsyncStorage.multiGet(keys);

      const result = Object.fromEntries(data);
      // Setting Up Completed Session Data
      setSessionState({
        completedSessionId: result.completedSessionId || null,
        productNameAr: result.productNameAr || null,
        productNameEn: result.productNameEn || null,
        customerName: result.customerName || null,
        date: result.date || null,
        time: result.time || null,
      });
      console.log("Retrieved completeSessionData on App Startup:", result);
      if (result.completedSessionId !== null) {
        dispatch(setIsModalVisible(true));
      } else {
        console.log("No session Data found.");
      }
    } catch (error) {
      console.error("Error retrieving session ID:", error);
    }
  };

  useEffect(() => {
    fetchData();
    showAddNotesModal();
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
              colors={['#00BFFF']} // Customize loading indicator color
              tintColor={'#00BFFF'} // Customize loading indicator color
              progressBackgroundColor='#001F3F' // Deep navy blue background
            />
          }
        >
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
                  setSessionState={setSessionState}
                />
              </View>
            ) : (
              <View style={[tailwind`m-5 p-5 rounded-md mb-25`, { backgroundColor: '#041F37' }]}>
                  <Text style={tailwind`text-l text-white`}>No Upcoming Sessions</Text>
              </View>
            )
            )}
          </View>

          {/* Add Notes Modal */}
          <Modal
            isVisible={isModalVisible}
            onBackdropPress={toggleModal}
            onRequestClose={toggleModal}
            transparent={true}
            style={tailwind`m-0 justify-end`}
            animationIn="slideInUp"
            animationOut="slideOutDown"
          >
            <AddNotesModal tModal={toggleModal} sessionState={sessionState} />
          </Modal>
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
