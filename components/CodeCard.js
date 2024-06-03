import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import tailwind from 'twrnc'
import { Feather } from '@expo/vector-icons';

const CodeCard = ({ code }) => {
    return (
        <View>
            <View style={tailwind`mt-10 ml-5 mr-5 flex-row justify-between items-center`}>
                <Text style={tailwind`text-white text-xl`}>My Code</Text>
                <TouchableOpacity>
                    <Feather name="share" size={15} color="white" style={[tailwind`p-2 rounded-md`]} />
                </TouchableOpacity>
            </View>

            <View style={[tailwind`ml-5 mr-5 flex-row justify-between p-5 items-center rounded-md`, styles.codeContainer]}>
                <Text style={tailwind`text-white text-2xl font-bold`}>{code}</Text>
                <TouchableOpacity>
                    <Text style={tailwind`text-white`}>Tap to copy</Text>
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