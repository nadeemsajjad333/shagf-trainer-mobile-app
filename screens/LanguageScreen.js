import React, { useContext, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { LanguageContext } from '../context/LanguageContext';
import tailwind from 'twrnc';
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LanguageSelection = () => {
    const { toggleLanguage, language, translations } = useContext(LanguageContext);
    const navigation = useNavigation();

    useEffect(() => {
        const checkLanguage = async () => {
            const storedToken = await AsyncStorage.getItem('token');
            const storedLanguage = await AsyncStorage.getItem('language');
            if (storedToken && storedLanguage) {
                navigation.navigate('HomeScreen');
            } else if (storedToken == null && storedLanguage) {
                navigation.navigate('LoginScreen');
            }
        };

        checkLanguage();
    }, []);

    return (
        <LinearGradient
            colors={['#114567', '#001A3D']}
            style={[tailwind`h-full`]}
        >
            <View style={tailwind`flex-1 justify-center items-center`}>
                <Text style={tailwind`text-center m-10 text-white text-xl font-bold`}>{translations[language]?.page30?.translations?.title1 || 'Choose your language'}</Text>
                <View style={tailwind`flex-row`}>
                    <TouchableOpacity onPress={() => toggleLanguage(false)} style={tailwind`mx-4 border rounded-md border-[#356996] p-5`}>
                        <Image
                            source={require('../assets/icons/en.png')}
                            style={[tailwind`mb-2 w-10 h-10`]}
                        />
                        <Text style={tailwind`text-center mt-2 text-white`}>{translations[language]?.page30?.translations?.label1 || 'EN'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => toggleLanguage(true)} style={tailwind`mx-4 border rounded-md border-[#356996] p-5`}>
                        <Image
                            source={require('../assets/icons/ar.png')}
                            style={[tailwind`mb-2 w-10 h-10`]}
                        />
                        <Text style={tailwind`text-center mt-2 text-white`}>{translations[language]?.page30?.translations?.label2 || 'AR'}</Text>
                    </TouchableOpacity>

                </View>
                <TouchableOpacity onPress={() => navigation.navigate('LoginScreen')}
                    style={tailwind`px-4 py-4 rounded-md border-2 border-white m-10`} >
                    <Text style={tailwind`text-white`}>{translations[language]?.page30?.translations?.button1 || 'Proceed'}</Text>
                </TouchableOpacity>
            </View>
        </LinearGradient >

    );
};

export default LanguageSelection;
