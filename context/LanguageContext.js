// context/LanguageContext.js
import React, { createContext, useEffect, useState } from 'react';
import { I18nManager, Alert } from 'react-native';
import * as Updates from 'expo-updates';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [isRTL, setIsRTL] = useState(I18nManager.isRTL);
    const [language, setLanguage] = useState('EN');
    const [translations, setTranslations] = useState({});

    useEffect(() => {
        const loadLanguagePreference = async () => {
            try {
                const savedLanguage = await AsyncStorage.getItem('language');
                if (savedLanguage) {
                    setLanguage(savedLanguage);
                }
            } catch (error) {
                console.error('Error loading language preference:', error);
            }
        };

        loadLanguagePreference();
    }, []);


    useEffect(() => {
        const fetchLanguageData = async () => {
            try {
                const response = await fetch('https://dev74.codegreen.technology/nawat/api/public/api/service-provider/languages');
                const data = await response.json();
                setTranslations(data.data);
            } catch (error) {
                console.error('Error fetching language data:', error);
            }
        };

        fetchLanguageData();
    }, []);

    const toggleLanguage = async (isArabic) => {
        try {
            I18nManager.forceRTL(isArabic);
            setIsRTL(isArabic);
            const selectedLanguage = isArabic ? 'ar' : 'en';
            setLanguage(selectedLanguage); // Update language state
            await AsyncStorage.setItem('language', selectedLanguage); // Save language preference to AsyncStorage
            await Updates.reloadAsync();
        } catch (error) {
            Alert.alert('Error', 'An error occurred while changing the language direction.');
        }
    };

    return (
        <LanguageContext.Provider value={{ isRTL, language, toggleLanguage, translations }}>
            {children}
        </LanguageContext.Provider>
    );
};
