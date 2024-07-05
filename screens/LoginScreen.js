import React, { useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Button, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import LoginLogoContainer from '../components/LoginLogoContainer';
import tailwind, { style } from 'twrnc';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LanguageContext } from '../context/LanguageContext';

const LoginScreen = () => {
    const navigation = useNavigation();

    const [mobileno, setMobileno] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [passwordVisible, setPasswordVisible] = useState(false);
    const scrollViewRef = useRef(null);

    const { language, translations } = useContext(LanguageContext);

    useEffect(() => {
        const checkLogin = async () => {
            const storedToken = await AsyncStorage.getItem('token');
            if (storedToken) {
                navigation.navigate('HomeScreen');
            }
        };

        checkLogin();
    }, []);

    const handleLogin = async () => {
        setLoading(true);
        try {
            // Make API call to authenticate user
            const response = await fetch('https://dev74.codegreen.technology/nawat/api/public/api/service-provider/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ mobileno, password, language }),
            });

            if (response.ok) {
                const data = await response.json();
                //console.error(data);

                if (data.status == 'ok') {
                    const { token, data: userData } = data;

                    // Store token and name in AsyncStorage
                    await AsyncStorage.setItem('token', token);
                    await AsyncStorage.setItem('name', userData.service_provider_profile.name);
                    await AsyncStorage.setItem('photo', userData.service_provider_profile.photo);
                    await AsyncStorage.setItem('code', JSON.stringify(userData.id));

                    // Navigate to home screen
                    navigation.navigate('HomeScreen');
                } else {
                    Alert.alert(
                        translations[language]?.page31?.translations?.alert3 || 'Error',
                        data.message,
                        [{
                            text: translations[language]?.page31?.translations?.alert1 || 'Ok',
                        },
                        ]
                    );
                }

            } else {
                // Handle login error
                console.error('Error Login');
            }
        } catch (error) {
            console.error('Error logging in:', error);
        } finally {
            setLoading(false); // Set loading state to false when login completes
        }
    };

    const handleScrollToBottom = () => {
        if (scrollViewRef.current) {
            scrollViewRef.current.scrollToEnd({ animated: true });
        }
    };

    return (

        <View>

            <LinearGradient
                colors={['#114567', '#001A3D']}
                style={[tailwind`h-full`, styles.gradient]}
            >
                <ScrollView ref={scrollViewRef}>
                    <TouchableOpacity onPress={() => navigation.navigate('LanguageSelection')} style={tailwind`absolute top-10 left-5 z-10 pt-15`}>
                        <Ionicons name={language == 'ar' ? 'arrow-forward' : 'arrow-back'} size={24} color="white" />
                    </TouchableOpacity>
                    <LoginLogoContainer />
                    <Text style={tailwind`text-center m-5 text-3xl font-bold text-white`}>{translations[language]?.page31?.translations?.title1 || 'Trainer Login'}</Text>

                    <View style={tailwind`relative mb-1`}>
                        <View style={tailwind`flex-row pl-5 pr-5`}><Text style={tailwind`text-white`}>{translations[language]?.page31?.translations?.label1 || 'Phone'}</Text></View>
                        <View style={tailwind`flex-row items-center m-5`}>
                            <View style={tailwind`w-20`}>
                                <Text style={tailwind`flex-1 flex-row text-white p-3  mr-2 text-center border bg-[#041F37] border-[#0E6AAD] rounded-md`}>+966</Text>
                            </View>
                            <View style={tailwind`flex-1 flex-row items-center border  p-2 pb-3 text-white bg-[#041F37] border-[#0E6AAD] rounded-md`}>
                                <TextInput
                                    style={[tailwind`flex-1 text-white`, { textAlign: language === 'ar' ? 'right' : 'left' }]}
                                    placeholder={translations[language]?.page31?.translations?.placeholder1 || "Enter your phone number"}
                                    placeholderTextColor="#6B7D8E"
                                    value={mobileno}
                                    onChangeText={setMobileno}
                                    keyboardType="numeric"
                                    onFocus={handleScrollToBottom}
                                />
                                <Feather name="phone" size={24} color="#6B7D8E" />
                            </View>

                        </View>
                    </View>
                    <View style={tailwind`relative`}>
                        <View style={tailwind`flex-row pl-5 pr-5`}><Text style={tailwind`text-white`}>{translations[language]?.page31?.translations?.label2 || 'Password'}</Text></View>
                        <View style={tailwind`flex-row items-center bg-[#041F37] border-2 border-[#0E6AAD] rounded-md m-5 px-4 py-3`}>
                            <TextInput
                                style={[tailwind`flex-1 text-white`, { textAlign: language === 'ar' ? 'right' : 'left' }]}
                                placeholder={translations[language]?.page31?.translations?.placeholder2 || "Enter Password"}
                                placeholderTextColor="#6B7D8E"
                                secureTextEntry={!passwordVisible}
                                value={password}
                                onChangeText={setPassword}
                                onFocus={handleScrollToBottom}
                            />
                            <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)}>
                                <Feather
                                    name={passwordVisible ? 'eye' : 'eye-off'}
                                    size={24}
                                    color="#6B7D8E"
                                    style={tailwind`ml-2`}
                                />
                            </TouchableOpacity>
                            <Feather name="lock" size={24} color="#6B7D8E" style={tailwind`ml-2`} />
                        </View>
                    </View>
                    <View style={tailwind`relative`}>
                        <TouchableOpacity onPress={() => navigation.navigate('ForgotPasswordScreen')} style={tailwind`mr-5 mb-5 mt-1`}>
                            <Text style={tailwind`text-white text-right`}>{translations[language]?.page31?.translations?.link1 || "Forgot Password?"}</Text>
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity
                        style={tailwind`px-4 py-4 rounded-md border-2 border-white m-5`}
                        onPress={loading ? null : handleLogin}
                    >
                        {loading ? (
                            <ActivityIndicator size="small" color="white" /> // Show loader while login is in progress
                        ) : (
                            <Text style={tailwind`text-white text-center`}>{translations[language]?.page31?.translations?.button1 || "Login"}</Text>
                        )}


                    </TouchableOpacity>
                    <View style={tailwind`mb-50`}></View>
                </ScrollView>
            </LinearGradient>

        </View>
    )
}

export default LoginScreen;

const styles = StyleSheet.create({});