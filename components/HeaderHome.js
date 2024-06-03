import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import tailwind from 'twrnc'
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const HeaderHome = ({ name }) => {
    const navigation = useNavigation();

    return (
        <View style={tailwind`mt-15 ml-5 mr-5 flex-row justify-between items-center`}>
            <View>
                <Text style={tailwind`text-white`}>Welcome Back</Text>
                <Text style={tailwind`text-white text-2xl`}>{name}</Text>
            </View>
            <View>
                <TouchableOpacity onPress={() => navigation.navigate('ProfileScreen')}>
                    <Feather name="user" size={24} color="#6B7D8E" style={[tailwind`p-2 rounded-md`, { borderColor: '#252A3E', backgroundColor: '#252A3E' }]} />
                </TouchableOpacity>
            </View>
        </View>
    )
}

export default HeaderHome

const styles = StyleSheet.create({})