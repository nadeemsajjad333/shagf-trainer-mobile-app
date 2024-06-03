import { ActivityIndicator, Alert, Button, Image, Linking, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import tailwind from 'twrnc'
import { Feather } from '@expo/vector-icons';
import SessionCard from '../components/SessionCard'
import Nav from '../components/Nav'
import { DateTimePickerAndroid, DateTimePicker } from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ProfileScreen = () => {
    const navigation = useNavigation();
    const [loading, setLoading] = useState(true);
    const [sessionData, setSessionData] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [token, setToken] = useState(null);
    const [imageLoading, setImageLoading] = useState(true);

    const handleCustomerCare = () => {
        const url = `https://wa.me/message/IIONO2A52IABE1`;
        Linking.openURL(url).catch(err => console.error("Couldn't load page", err));
    };


    const handleLogout = async () => {
        try {
            await AsyncStorage.multiRemove(['code', 'token', 'name']);
            console.log('Logged out successfully');
            navigation.navigate('LoginScreen');
        } catch (error) {
            console.error('Failed to log out:', error);
        }
    };

    const confirmLogout = () => {
        Alert.alert(
            "Confirm Logout",
            "Are you sure you want to log out?",
            [
                {
                    text: "Cancel",
                    onPress: () => console.log("Logout cancelled"),
                    style: "cancel"
                },
                { text: "OK", onPress: handleLogout }
            ],
            { cancelable: false }
        );
    };

    const fetchData = async () => {
        try {
            const storedToken = await AsyncStorage.getItem('token');
            const storedName = await AsyncStorage.getItem('name');
            const storedCode = await AsyncStorage.getItem('code');

            if (storedToken) {
                setToken(storedToken);
            }

            const response = await fetch('https://dev74.codegreen.technology/nawat/api/public/api/service-provider/profile', {
                headers: {
                    Authorization: `Bearer ${storedToken}`
                }
            });

            if (response.ok) {
                const data = await response.json();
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
            setRefreshing(false); // Set refreshing to false after fetching data
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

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
                    <View style={tailwind`mt-15 ml-5 mr-10 items-center`}>
                        <Text style={tailwind`text-white`}>My Account</Text>
                    </View>
                    {imageLoading && <ActivityIndicator size="large" color="white" />}
                    <View style={tailwind`items-center mt-5`}>
                        <Image
                            source={{
                                uri: 'https://dev74.codegreen.technology/nawat/api/public/' + sessionData?.service_provider_profile?.photo,
                            }}
                            style={[tailwind`rounded-full`, { width: 100, height: 100 }]}
                            onLoadStart={() => setImageLoading(true)}
                            onLoadEnd={() => setImageLoading(false)}
                            onError={() => {
                                setImageLoading(false);
                            }}
                        />
                    </View>
                    <Text style={tailwind`text-white mt-2 text-2xl text-center`}>{sessionData?.service_provider_profile?.name}</Text>

                    <View style={tailwind`flex-row justify-center  mt-5`}>
                        <View style={tailwind`flex-row justify-center items-center`}>
                            <Feather name="mail" size={15} color="white" style={[tailwind`p-2 rounded-md`]} />
                            <Text style={[tailwind`text-white`, styles.label]}>{sessionData?.email}</Text>
                        </View>
                        <View style={tailwind`flex-row justify-center items-center ml-10`}>
                            <Feather name="phone" size={15} color="white" style={[tailwind`p-2 rounded-md`]} />
                            <Text style={[tailwind`text-white`, styles.label]}>{sessionData?.mobileno}</Text>
                        </View>
                    </View>

                    <View style={tailwind`flex-row flex-wrap m-5`}>
                        <TouchableOpacity style={[tailwind`p-4 m-1 items-center rounded-md`, styles.card]} onPress={() => navigation.navigate('BookingScreen')}>
                            <Image
                                source={require('../assets/icons/booking.png')}
                                style={[tailwind`mb-2`, { width: 50, height: 50, resizeMode: 'contain' }]}
                            />
                            <Text style={tailwind`text-white text-center`}>Booking</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[tailwind`p-4 m-1 items-center rounded-md`, styles.card]} onPress={() => navigation.navigate('SummaryScreen')}>
                            <Image
                                source={require('../assets/icons/summary.png')}
                                style={[tailwind`mb-2`, { width: 50, height: 50, resizeMode: 'contain' }]}
                            />
                            <Text style={tailwind`text-white text-center`}>Summary</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[tailwind`p-4 m-1 items-center rounded-md`, styles.card]} onPress={() => navigation.navigate('SlotsScreen')}>
                            <Image
                                source={require('../assets/icons/slots.png')}
                                style={[tailwind`mb-2`, { width: 50, height: 50, resizeMode: 'contain' }]}
                            />
                            <Text style={tailwind`text-white text-center`}>Slots</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
                <View style={tailwind`m-5 mb-25`}>
                    <TouchableOpacity
                        style={tailwind`px-4 py-4 rounded-md border-2 border-white mb-5`}
                        onPress={handleCustomerCare}
                    >
                        {loading ? (
                            <ActivityIndicator size="small" color="white" /> // Show loader while login is in progress
                        ) : (
                            <Text style={tailwind`text-white text-center`}>Customer Care</Text>
                        )}


                    </TouchableOpacity>

                    <TouchableOpacity
                        style={tailwind`px-4 py-4 rounded-md border-2 border-white`}
                        onPress={confirmLogout}
                    >
                        {loading ? (
                            <ActivityIndicator size="small" color="white" /> // Show loader while login is in progress
                        ) : (
                            <Text style={tailwind`text-white text-center`}>Logout</Text>
                        )}


                    </TouchableOpacity>
                </View>


            </LinearGradient>
            <Nav />
        </SafeAreaView>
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