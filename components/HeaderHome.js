import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useContext } from 'react'
import tailwind from 'twrnc'
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LanguageContext } from '../context/LanguageContext';

const HeaderHome = ({ name }) => {
    const navigation = useNavigation();
    const { language, translations } = useContext(LanguageContext);

    return (
        <View style={tailwind`mt-15 ml-5 mr-5 flex-row justify-between`}>
            <View>
                <Text style={tailwind`text-white`}>{translations[language]?.page32?.translations?.title1 || 'Welcome Back'}</Text>
                <Text style={[tailwind`text-white text-2xl`, { alignSelf: language === 'ar' ? 'flex-start' : 'flex-start' }]}>{name}</Text>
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