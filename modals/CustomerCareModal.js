import React, { useContext, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, Alert, Image, Linking } from 'react-native';
import tailwind from 'twrnc';
import { Feather } from '@expo/vector-icons';
import { LanguageContext } from '../context/LanguageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CustomerCareModal = ({ tModal, goals, custom_goal }) => {
    const { language, translations } = useContext(LanguageContext);
    const [settings, setSettings] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    const toggleModal = () => {
        tModal();
    };

    const fetchData = async () => {
        try {
            const storedToken = await AsyncStorage.getItem('token');

            if (storedToken) {
                setToken(storedToken);
            }

            const response = await fetch('https://dev74.codegreen.technology/nawat/api/public/api/customer/settings', {
                headers: {
                    Authorization: `Bearer ${storedToken}`
                }
            });

            if (response.ok) {
                const data = await response.json();

                if (data.status === 'ok') {
                    // console.log(data.data);
                    setSettings(data.data);
                } else {
                    setSettings(null);
                    //console.error(data.message);
                }
            } else {
                console.error('Failed to fetch settings data:', response.statusText);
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

    const callCustomerCare = () => {
        universalPhoneCall(settings.customerCare);
    };

    const whatsappCustomerCare = () => {
        Linking.openURL(settings.customerCareWhatsapp);
    };

    const universalPhoneCall = (phone) => {
        let phoneNumber = phone;
        if (Platform.OS === 'ios') {
            phoneNumber = `tel:${phone}`;
        } else {
            // For web and android
            phoneNumber = `tel:${phone}`;
        }
        Linking.openURL(phoneNumber);
    };

    return (
        <View>
            <View style={[tailwind`p-5 rounded-t-xl`, styles.modal]}>
                <View style={tailwind`flex-row justify-between`}>
                    <View></View>
                    <Text style={tailwind`text-lg font-bold text-white text-center`}>{translations[language]?.page33?.translations?.title1 || 'Contact Customer Care'}</Text>
                    <TouchableOpacity onPress={toggleModal}><Feather name="x" size={24} color="#B3B3B3" /></TouchableOpacity>
                </View>

                <View style={tailwind`flex justify-between items-center p-5`}>
                    <Image
                        source={require('../assets/icons/need_help_banner.png')}
                        style={[tailwind`mb-2`, { width: 300, height: 300, resizeMode: 'contain' }]}
                    />
                    <Text style={tailwind`text-white text-lg mb-10`}>
                        {translations[language]?.page33?.translations?.label5 || 'Contact Our Customer Care By Call Or Chat'}
                    </Text>
                    <View style={tailwind`flex-row justify-between`}>
                        <TouchableOpacity
                            style={tailwind`px-4 py-4 rounded-md border-2 border-white mb-5 w-1/2 mr-2`}
                            onPress={whatsappCustomerCare}
                        >
                            <Text style={tailwind`text-white text-center`}>{translations[language]?.page33?.translations?.button4 || 'Call'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={tailwind`px-4 py-4 rounded-md border-2 border-white mb-5 w-1/2`}
                            onPress={callCustomerCare}
                        >
                            <Text style={tailwind`text-white text-center`}>{translations[language]?.page33?.translations?.button3 || 'Chat'}</Text>
                        </TouchableOpacity>
                    </View>

                </View>
            </View>
        </View>
    );
};

export default CustomerCareModal;

const styles = StyleSheet.create({
    modal: {
        backgroundColor: '#0A3356'
    }
});
