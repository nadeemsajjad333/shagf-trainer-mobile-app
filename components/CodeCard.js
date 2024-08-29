import { Alert, Clipboard, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useContext } from 'react'
import tailwind from 'twrnc'
import { Feather } from '@expo/vector-icons';
import { LanguageContext } from '../context/LanguageContext';

const CodeCard = ({ code }) => {
    const { language, translations } = useContext(LanguageContext);

    const copyToClipboard = (text) => {
        Clipboard.setString(text);
        Alert.alert(
            translations[language]?.page31?.translations?.alert4 || 'Success',
            translations[language]?.page32?.translations?.alert1 || `Copied to your clipboard`,
            [{
                text: translations[language]?.page31?.translations?.alert1 || 'Ok',
            },
            ]);
    };

    const shareContent = async () => {
        try {
            const result = await Share.share({
                message: `Please enter this code ${code} while purchasing a package.`,
            });

            if (result.action === Share.sharedAction) {
                if (result.activityType) {
                    // shared with activity type of result.activityType
                    console.log(`Shared via ${result.activityType}`);
                } else {
                    // shared
                    console.log('Shared successfully');
                }
            } else if (result.action === Share.dismissedAction) {
                // dismissed
                console.log('Share dismissed');
            }
        } catch (error) {
            console.error('Error sharing:', error.message);
        }
    };


    return (
        <View>
            <View style={tailwind`mt-10 ml-5 mr-5 flex-row justify-between items-center`}>
                <Text style={tailwind`text-white text-xl`}>{translations[language]?.page32?.translations?.title2 || 'My Code'}</Text>
                <TouchableOpacity onPress={shareContent}>
                    <Feather name="share" size={15} color="white" style={[tailwind`p-2 rounded-md`]} />
                </TouchableOpacity>
            </View>

            <View style={[tailwind`ml-5 mr-5 flex-row justify-between p-5 items-center rounded-md`, styles.codeContainer]}>
                <Text style={tailwind`text-white text-2xl font-bold`}>{code}</Text>
                <TouchableOpacity onPress={() => copyToClipboard(code)}>
                    <Text style={tailwind`text-white`}>{translations[language]?.page32?.translations?.label1 || 'Tap to copy'}</Text>
                </TouchableOpacity>
            </View>
        </View>

    )
}

export default CodeCard

const styles = StyleSheet.create({
    codeContainer: {
        backgroundColor: 'rgba(51, 185, 120, 0.65)'
    }
})