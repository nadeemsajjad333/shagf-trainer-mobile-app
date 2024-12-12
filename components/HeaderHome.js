import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useContext, useEffect, useState } from 'react'
import tailwind from 'twrnc'
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LanguageContext } from '../context/LanguageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {IMAGE_BASE_URL} from '../env.json'

const HeaderHome = ({ name }) => {
    const navigation = useNavigation();
    const { language, translations } = useContext(LanguageContext);
    const [photoUri, setPhotoUri] = useState(null);

    useEffect(() => {
        const fetchPhoto = async () => {
            try {
                const uri = await AsyncStorage.getItem('photo');
                if (uri) {
                    setPhotoUri(uri);

                }
            } catch (error) {
                console.error('Failed to load photo from AsyncStorage:', error);
            }
        };

        fetchPhoto();
    }, []);

    return (
        <View style={tailwind`ml-5 mr-5 flex-row justify-between`}>
            <View>
                <Text style={tailwind`text-white`}>{translations[language]?.page32?.translations?.title1 || 'Welcome Back'}</Text>
                <Text style={[tailwind`text-white text-2xl`, { alignSelf: language === 'ar' ? 'flex-start' : 'flex-start' }]}>{name}</Text>
            </View>
            <View>
                <TouchableOpacity onPress={() => navigation.navigate('ProfileScreen')}>
                    {photoUri ? (
                        <Image
                            source={{ uri: IMAGE_BASE_URL + photoUri }}
                            style={[tailwind`p-2 rounded-md`, { width: 45, height: 45, borderColor: '#252A3E', backgroundColor: '#252A3E' }]}
                        />
                    ) : (
                        <Feather
                            name="user"
                            size={24}
                            color="#6B7D8E"
                            style={[tailwind`p-2 rounded-md`, { borderColor: '#252A3E', backgroundColor: '#252A3E' }]}
                        />
                    )}
                </TouchableOpacity>
            </View>
        </View>
    )
}

export default HeaderHome

const styles = StyleSheet.create({})