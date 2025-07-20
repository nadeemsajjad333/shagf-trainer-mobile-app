import { ActivityIndicator, Alert, Button, Image, Linking, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useContext, useEffect, useState } from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import tailwind from 'twrnc'
import { Feather } from '@expo/vector-icons';
import SessionCard from '../components/SessionCard'
import Nav from '../components/Nav'
import { DateTimePickerAndroid, DateTimePicker } from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LanguageContext } from '../context/LanguageContext';
import Modal from 'react-native-modal';
import CustomerCareModal from '../modals/CustomerCareModal';
import {API_BASE_URL, IMAGE_BASE_URL} from '../env.json'

const ProfileScreen = () => {
    const navigation = useNavigation();
    const { language, translations } = useContext(LanguageContext);
    const [loading, setLoading] = useState(true);
    const [sessionData, setSessionData] = useState(null);
    const [token, setToken] = useState(null);
    const [nameAr, setNameAr] = useState(null);
    const [imageLoading, setImageLoading] = useState(true);
    const [profilePicStatus, setProfilePicStatus] = useState();
    const [profilePicUri, setProfilePicUri] = useState();

    const [isModalVisible, setModalVisible] = useState(false);
    const toggleModal = () => {
        setModalVisible(!isModalVisible);
    };

    const handleCustomerCare = () => {
        const url = `https://wa.me/message/IIONO2A52IABE1`;
        Linking.openURL(url).catch(err => console.error("Couldn't load page", err));
    };


    const handleLogout = async () => {
        try {
            await AsyncStorage.multiRemove(['code', 'token', 'name', 'expoPushToken', 'photo', 'nameAr']);
            console.log('Logged out successfully');
            navigation.reset({
                index:0,
                routes:[{name:'LoginScreen'}]
              })        
            } catch (error) {
            console.error('Failed to log out:', error);
        }
    };

    const confirmLogout = () => {
        Alert.alert(
            translations[language]?.page31?.translations?.alert5 || 'Confirm',
            translations[language]?.page33?.translations?.alert1 || 'Are you sure you want to log out?',
            [
                {
                    text: translations[language]?.page31?.translations?.alert2 || 'Cancel',
                    onPress: () => console.log("Logout cancelled"),
                    style: "cancel"
                },
                { text: translations[language]?.page31?.translations?.alert1 || 'Ok', onPress: handleLogout }
            ],
            { cancelable: false }
        );
    };

    const fetchData = async () => {
        try {
            const [[, storedToken], [, storedName], [, storedCode], [, storedNameAr]] = await AsyncStorage.multiGet([
                'token',
                'name',
                'code',
                'nameAr',
              ]);

            if (storedToken) {
                setToken(storedToken);
            }
            if (storedNameAr) {
                setNameAr(storedNameAr);
            }

            const response = await fetch(`${API_BASE_URL}service-provider/profile`, {
                headers: {
                    Authorization: `Bearer ${storedToken}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                const profilePicResponse = await fetch(`${IMAGE_BASE_URL}${data.data.service_provider_profile?.photo}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    });
                    setProfilePicUri(JSON.stringify(data.data.service_provider_profile?.photo))
                    setProfilePicStatus(JSON.stringify(profilePicResponse.status))
                    console.log("profilePicResponseStatus: ",profilePicResponse.status);
                if (data.status === 'ok') {
                    setSessionData(data.data);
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
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    return (
        <View>
            <LinearGradient
                colors={['#114567', '#001A3D']}
                style={[tailwind`h-full`, styles.gradient]}
            >
                <ScrollView>
                    <View style={tailwind`flex-1 mt-19 items-center`}>
                        <Text style={tailwind`text-white`}>{translations[language]?.page32?.translations?.nav3 || 'Account'}</Text>
                    </View>
                    {/* {imageLoading && <ActivityIndicator size="large" color="white" />} */}
                    {loading ? 
                    <View style={tailwind`justify-center items-center`}>
                        <ActivityIndicator size="large" color="#00BFFF" style={tailwind`h-58 w-58`} />
                  </View> 
                    : (
                        <>
                            <View style={tailwind`items-center mt-5`}>
                            {profilePicUri && profilePicStatus !== '404' ? 
                                <Image
                                    source={{
                                        uri: IMAGE_BASE_URL + sessionData?.service_provider_profile?.photo,
                                    }}
                                    style={[tailwind`rounded-full`, { width: 100, height: 100 }]}
                                    onLoadStart={() => setImageLoading(true)}
                                    onLoadEnd={() => setImageLoading(false)}
                                    onError={() => {
                                        setImageLoading(false);
                                    }}
                                /> : (
                                    <Feather
                                        name="user"
                                        size={83}
                                        color="#fff"
                                        style={[tailwind`p-2 rounded-md`, { borderColor: '#252A3E', backgroundColor: '#041F37', }]}
                                    />
                                )}
                                
                            </View>
                            <Text style={tailwind`text-white mt-2 text-2xl text-center`}>{language === 'ar' ? nameAr : sessionData?.service_provider_profile?.name}</Text>

                            <View style={tailwind`flex-row m-5`}>
                                <View style={tailwind`flex-row items-center`}>
                                    <Feather name="mail" size={15} color="white" style={[tailwind`p-2 rounded-md`, styles.icon]} />
                                    <Text style={[tailwind`text-white`, styles.label, tailwind`ml-2`]}>{sessionData?.email}</Text>
                                </View>
                                <View style={tailwind`flex-row items-center`}>
                                    <Feather name="phone" size={15} color="white" style={[tailwind`p-2 rounded-md`, styles.icon]} />
                                    <Text style={[tailwind`text-white`, styles.label, tailwind`ml-2`]}>{sessionData?.mobileno}</Text>
                                </View>
                            </View>
                        </>
                    )}


                    <View style={tailwind`flex-row flex-wrap m-5`}>
                        <TouchableOpacity style={[tailwind`p-4 m-1 items-center rounded-md`, styles.card]} onPress={() => navigation.navigate('BookingScreen')}>
                            <Image
                                source={require('../assets/icons/booking.png')}
                                style={[tailwind`mb-2`, { width: 50, height: 50, resizeMode: 'contain' }]}
                            />
                            <Text style={tailwind`text-white text-center`}>{translations[language]?.page33?.translations?.label1 || 'Sessions'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[tailwind`p-4 m-1 items-center rounded-md`, styles.card]} onPress={() => navigation.navigate('SummaryScreen')}>
                            <Image
                                source={require('../assets/icons/summary.png')}
                                style={[tailwind`mb-2`, { width: 50, height: 50, resizeMode: 'contain' }]}
                            />
                            <Text style={tailwind`text-white text-center`}>{translations[language]?.page33?.translations?.label2 || 'Summary'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[tailwind`p-4 m-1 items-center rounded-md`, styles.card]} onPress={() => navigation.navigate('SlotsScreen')}>
                            <Image
                                source={require('../assets/icons/slots.png')}
                                style={[tailwind`mb-2`, { width: 50, height: 50, resizeMode: 'contain' }]}
                            />
                            <Text style={tailwind`text-white text-center`}>{translations[language]?.page33?.translations?.label3 || 'Slots'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[tailwind`p-4 m-1 items-center rounded-md`, styles.card]} onPress={() => navigation.navigate('MyLanguageScreen')}>
                            <Image
                                source={require('../assets/icons/language.png')}
                                style={[tailwind`mb-2`, { width: 50, height: 50, resizeMode: 'contain' }]}
                            />
                            <Text style={tailwind`text-white text-center`}>{translations[language]?.page33?.translations?.label4 || 'Language'}</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={tailwind`m-5 mb-25`}>
                        <TouchableOpacity
                            style={tailwind`px-4 py-4 rounded-md border-2 border-white mb-5`}
                            onPress={toggleModal}
                        >
                        <Text style={tailwind`text-white text-center`}>{translations[language]?.page33?.translations?.button1 || 'Customer Care'}</Text>
                        </TouchableOpacity>
                        <Modal
                            isVisible={isModalVisible}
                            onBackdropPress={toggleModal}
                            style={tailwind`m-0 justify-end`}
                            animationIn="slideInUp"
                            animationOut="slideOutDown"
                        ><CustomerCareModal tModal={toggleModal} />
                        </Modal>

                        <TouchableOpacity
                            style={tailwind`px-4 py-4 rounded-md border-2 border-white`}
                            onPress={confirmLogout}
                        >
                        <Text style={tailwind`text-white text-center`}>{translations[language]?.page33?.translations?.button2 || 'Logout'}</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>



            </LinearGradient>
            <Nav />
        </View>
    )
}

export default ProfileScreen

const styles = StyleSheet.create({
    label: {
        color: '#B3B3B3'
    },
    card: {
        backgroundColor: '#041F37',
        width: "45%",
        height: 120
    },
})