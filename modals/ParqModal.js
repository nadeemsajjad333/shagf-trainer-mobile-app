import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, Alert } from 'react-native';
import tailwind from 'twrnc';
import { Feather } from '@expo/vector-icons';

const ParqModal = ({ tModal, parq }) => {
    const toggleModal = () => {
        tModal();
    };

    return (
        <View>
            <View style={[tailwind`p-5 rounded-t-xl`, styles.modal]}>
                <View style={tailwind`flex-row justify-between`}>
                    <View></View>
                    <Text style={tailwind`text-lg font-bold text-white text-center`}>PARQ</Text>
                    <TouchableOpacity onPress={toggleModal}><Feather name="x" size={24} color="#B3B3B3" /></TouchableOpacity>
                </View>

                <Text style={tailwind`text-white`}>Do you have any injury?</Text>
                <Text style={tailwind`text-white capitalize`}>{parq.q1}</Text>
                <Text style={tailwind`text-white`}>Comments : {parq.q1_text}</Text>
                <Text style={tailwind`text-white mt-5`}>Need any special assistance?</Text>
                <Text style={tailwind`text-white capitalize`}>{parq.q2}</Text>
                <Text style={tailwind`text-white`}>Comments : {parq.q2_text}</Text>


                <TouchableOpacity onPress={toggleModal} style={[tailwind`px-4 py-4 rounded-md border-2 border-white m-5`, styles.button]}>
                    <Text style={tailwind`text-white text-center`}>Okay</Text>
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
