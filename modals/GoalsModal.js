import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, Alert } from 'react-native';
import tailwind from 'twrnc';
import { Feather } from '@expo/vector-icons';

const GoalsModal = ({ tModal, goals, custom_goal }) => {
    const toggleModal = () => {
        tModal();
    };

    return (
        <View>
            <View style={[tailwind`p-5 rounded-t-xl`, styles.modal]}>
                <View style={tailwind`flex-row justify-between`}>
                    <View></View>
                    <Text style={tailwind`text-lg font-bold text-white text-center`}>Goals</Text>
                    <TouchableOpacity onPress={toggleModal}><Feather name="x" size={24} color="#B3B3B3" /></TouchableOpacity>
                </View>

                <View style={tailwind`flex-row pt-5 pb-5`}>
                    {goals.length > 0 ? (
                        goals.map((goal, index) => (
                            <Text key={index} style={tailwind`text-white mr-10`}>
                                {goal?.goal?.title}
                            </Text>
                        ))
                    ) : (
                        <Text style={tailwind`text-white`}></Text>
                    )}
                    <Text style={tailwind`text-white`}>{custom_goal}</Text>
                </View>


                <TouchableOpacity onPress={toggleModal} style={[tailwind`px-4 py-4 rounded-md border-2 border-white m-5`, styles.button]}>
                    <Text style={tailwind`text-white text-center`}>Okay</Text>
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
