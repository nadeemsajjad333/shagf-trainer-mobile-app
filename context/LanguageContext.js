import React, { createContext, useEffect, useState } from 'react';
import { I18nManager, Alert } from 'react-native';
import * as Updates from 'expo-updates';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../env.json'

export const LanguageContext = createContext();


const tr = {
    en: {
        success_message: "Your measurements saved successfully!",
        error_message: "Something went wrong",
        body_measurements: "Body Measurements",
        right_arm: "Right Arm",
        left_arm: "Left Arm",
        chest: "Chest",
        waist: "Waist",
        btn: 'Body Measurment',
        belly: "Belly",
        hips: "Hips",
        left_thigh: "Left Thigh",
        right_thigh: "Right Thigh",
        save_measurements: "Save Measurements",
        enter_measurement: "Enter measurement (cm)",
        cancel: "Cancel",
        save: "Save",
        tt: 'e.g., 85',
        recorded_measurements: "Recorded Measurements",
        alert_title: "Sure",
        alert_message: "Are you sure to save your record?",
        yes: "Yes",
        no: "No",
    },
    ar: {
        success_message: "تم حفظ قياساتك بنجاح!",
        error_message: "حدث خطأ ما",
        body_measurements: "قياسات الجسم",
        right_arm: "محيط الذراع اليمين",
        left_arm: "محيط الذراع اليسار",
        chest: "محيط الصدر",
        waist: "محيط الخصر",
        belly: "محيط البطن",
        btn: 'قياس الجسم',
        hips: "محيط الورك أو الحوض",
        left_thigh: "محيط الفخذ اليسار",
        right_thigh: "محيط الفخذ اليمين",
        save_measurements: "حفظ القياسات",
        enter_measurement: "أدخل القياس (سم)",
        cancel: "إلغاء",
        save: "حفظ",
        tt: 'مثال: ٨٥',
        recorded_measurements: "القياسات المسجلة",
        alert_title: "تأكيد",
        alert_message: "هل أنت متأكد أنك تريد حفظ القياس؟",
        yes: "نعم",
        no: "لا",
    },
}

export const LanguageProvider = ({ children }) => {
    const [isRTL, setIsRTL] = useState(I18nManager.isRTL);
    const [language, setLanguage] = useState('EN');
    const [translations, setTranslations] = useState({});

    const [sessionState, setSessionState] = useState({
        completedSessionId: null,
        productNameAr: null,
        productNameEn: null,
        customerName: null,
        date: null,
        time: null,
    });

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
                const response = await fetch(`${API_BASE_URL}service-provider/languages`);
                const data = await response.json();
                // console.log('language rootLeveL data: ',JSON.stringify(data, null, 2));
                // console.log('language data.data: ',JSON.stringify(data.data, null, 2));
                setTranslations(data.data);
            } catch (error) {
                console.error('Error fetching language data:', error);
            }
        };

        fetchLanguageData();
    }, []);

    // Function to update sessionState
    const updateSessionState = (result) => {

        setSessionState({
            completedSessionId: result.completedSessionId || null,
            productNameAr: result.productNameAr || null,
            productNameEn: result.productNameEn || null,
            customerName: result.customerName || null,
            date: result.date || null,
            time: result.time || null,
        });
    };

    const updateLanguage = async (selectedLanguage) => {
        console.log('update language init ')
        const storedToken = await AsyncStorage.getItem('token');
        console.log('update language token ', storedToken)
        try {
            if (storedToken) {
                const response = await fetch(`${API_BASE_URL}service-provider/update-language`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${storedToken}`
                    },
                    body: JSON.stringify({ language: selectedLanguage }),
                });

                if (response.ok) {
                    console.log('update language updated ')
                }
            }

        } catch (error) {
            console.error('Failed to update the language on the server', error);
        }
    };

    const toggleLanguage = async (isArabic) => {
        try {

            I18nManager.forceRTL(isArabic);
            setIsRTL(isArabic);
            const selectedLanguage = isArabic ? 'ar' : 'en';
            setLanguage(selectedLanguage); // Update language state
            await AsyncStorage.setItem('language', selectedLanguage); // Save language preference to AsyncStorage
            await updateLanguage(selectedLanguage);
            await Updates.reloadAsync();


        } catch (error) {
            Alert.alert('Error', 'An error occurred while changing the language direction.');
        }
    };

    return (
        <LanguageContext.Provider value={{ isRTL, language, toggleLanguage, translations, tr, sessionState, updateSessionState, }}>
            {children}
        </LanguageContext.Provider>
    );
};
