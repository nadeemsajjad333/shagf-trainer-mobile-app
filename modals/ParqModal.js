import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, Alert } from 'react-native';
import tailwind from 'twrnc';
import { Feather } from '@expo/vector-icons';
import { LanguageContext } from '../context/LanguageContext';

const ParqModal = ({ tModal, parq }) => {
    const { language, translations } = useContext(LanguageContext);

    const toggleModal = () => {
        tModal();
    };

    return (
        <View>
            <View style={[tailwind`p-5 rounded-t-xl`, styles.modal]}>
                <View style={tailwind`flex-row justify-between`}>
                    <View></View>
                    <Text style={tailwind`text-lg font-bold text-white text-center pb-4`}>{translations[language]?.page32?.translations?.link2 || 'PARQ'}</Text>
                    <TouchableOpacity onPress={toggleModal}><Feather name="x" size={24} color="#B3B3B3" /></TouchableOpacity>
                </View>

                <Text style={tailwind`text-white`}>{translations[language]?.page32?.translations?.label6 || 'Do you have any injury?'}</Text>
                <Text style={[tailwind`text-white capitalize`, { alignSelf: language === 'ar' ? 'flex-start' : 'flex-start' }]}>{parq?.q1}</Text>
                <Text style={tailwind`text-white`}>{translations[language]?.page32?.translations?.label7 || 'Comments'} : {parq?.q1_text}</Text>
                <Text style={tailwind`text-white mt-5`}>{translations[language]?.page32?.translations?.label8 || 'Need any special assistance?'}</Text>
                <Text style={[tailwind`text-white capitalize`, { alignSelf: language === 'ar' ? 'flex-start' : 'flex-start' }]}>{parq?.q2}</Text>
                <Text style={tailwind`text-white`}>{translations[language]?.page32?.translations?.label7 || 'Comments'} : {parq?.q2_text}</Text>


                <TouchableOpacity onPress={toggleModal} style={[tailwind`px-4 py-4 rounded-md border-2 border-white m-5`, styles.button]}>
                    <Text style={tailwind`text-white text-center`}>{translations[language]?.page31?.translations?.alert1 || 'Ok'}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default ParqModal;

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
