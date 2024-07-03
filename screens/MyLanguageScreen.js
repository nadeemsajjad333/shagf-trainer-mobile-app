import React, { useContext, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { LanguageContext } from '../context/LanguageContext';
import tailwind from 'twrnc';
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Nav from '../components/Nav';
import { Feather } from '@expo/vector-icons';

const MyLanguageScreen = () => {
    const { toggleLanguage, language, translations } = useContext(LanguageContext);
    const navigation = useNavigation();

    return (
        <View>
            <LinearGradient
                colors={['#114567', '#001A3D']}
                style={[tailwind`h-full pt-15`]}
            >
                <View style={tailwind`ml-5 mr-5 flex-row justify-between items-center`}>
                    <TouchableOpacity onPress={() => navigation.navigate('ProfileScreen')}>
                        <Feather name={language === 'ar' ? 'arrow-right' : 'arrow-left'} size={24} color="white" style={[tailwind`p-2 rounded-md`, { borderColor: '#557890', backgroundColor: '#557890' }]} />
                    </TouchableOpacity>
                    <View>
                        <Text style={tailwind`text-white`}>{translations[language]?.page30?.translations?.title1 || 'Choose your language'}</Text>
                    </View>
                    <View></View>
                </View>
                <View style={tailwind`flex-row justify-center mt-20`}>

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


            </LinearGradient >
            <Nav />
        </View>
    );
};

export default MyLanguageScreen;
