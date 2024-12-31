import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, Alert, ScrollView } from 'react-native';
import tailwind from 'twrnc';
import { Feather } from '@expo/vector-icons';
import { LanguageContext } from '../context/LanguageContext';

const GoalsModal = ({ tModal, goals, custom_goal }) => {
    const { language, translations } = useContext(LanguageContext);

    const toggleModal = () => {
        tModal();
    };

    return (
        <View>
            <View style={[tailwind`p-5 rounded-t-xl`, styles.modal]}>
                <View style={tailwind`flex-row justify-between`}>
                    <View></View>
                    <Text style={tailwind`text-lg font-bold text-white text-center`}>{translations[language]?.page32?.translations?.link3 || 'Goals'}</Text>
                    <TouchableOpacity onPress={toggleModal}><Feather name="x" size={24} color="#B3B3B3" /></TouchableOpacity>
                </View>

                <ScrollView horizontal contentContainerStyle={tailwind`flex-row pt-5 pb-5 pl-1 pr-2`} showsHorizontalScrollIndicator={false} style={tailwind`mr-5 ml-5`}>
                    {goals.length > 0 ? (
                        goals.map((goal, index) => (
                            <Text
                                key={index}
                                style={tailwind`text-white mr-4 p-2 rounded bg-[#041F37]`}
                            >
                                {language == 'ar' ? goal?.goal?.title_ar : goal?.goal?.title}
                            </Text>
                        ))
                    ) : (
                        <Text style={tailwind`text-white`}></Text>
                    )}
                    {custom_goal > 0 && <Text style={tailwind`text-white p-2 rounded bg-[#041F37]`}>
                        {custom_goal}
                    </Text>}
                </ScrollView>


                <TouchableOpacity onPress={toggleModal} style={[tailwind`px-4 py-4 rounded-md border-2 border-white m-5`, styles.button]}>
                    <Text style={tailwind`text-white text-center`}>{translations[language]?.page31?.translations?.alert1 || 'Ok'}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default GoalsModal;

const styles = StyleSheet.create({
    modal: {
        backgroundColor: '#0A3356'
    },
    input: {
        borderColor: '#0E6AAD',
        backgroundColor: '#041F37'
    },
    iosPicker: {
        color: 'white',
    }
});
