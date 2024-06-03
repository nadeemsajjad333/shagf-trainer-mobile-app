import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, Alert } from 'react-native';
import Modal from 'react-native-modal';
import tailwind from 'twrnc';
import { Feather } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

const UpdateStatusModal = ({ sessionId, setSessionStatus, tModal }) => {
  const [selectedValue, setSelectedValue] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleModal = () => {
    tModal();
  };

  const updateSessionStatus = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('Token not found');
      }

      const response = await fetch('https://dev74.codegreen.technology/nawat/api/public/api/service-provider/update-session-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ session_id: sessionId, status: selectedValue })
      });

      if (!response.ok) {
        throw new Error('Server response not ok');
      }

      const data = await response.json();
      setLoading(false);
      if (data.status === 'ok') {
        setSessionStatus(selectedValue);
        toggleModal(); // Close the modal
      } else {
        Alert.alert('Error', data.message);
      }

    } catch (error) {
      console.error(error);
      setLoading(false);
      Alert.alert('Error', error.message || 'Something went wrong');
    }
  };

  return (
    <View>
      <View style={[tailwind`p-5 rounded-t-xl`, styles.modal]}>
        <View style={tailwind`flex-row justify-between`}>
          <View></View>
          <Text style={tailwind`text-lg font-bold text-white text-center`}>Update Status</Text>
          <TouchableOpacity onPress={toggleModal}><Feather name="x" size={24} color="#B3B3B3" /></TouchableOpacity>
        </View>

        <Text style={tailwind`text-white`}>Select an Option:</Text>
        <Picker
          selectedValue={selectedValue}
          onValueChange={(itemValue, itemIndex) => setSelectedValue(itemValue)}
          style={[tailwind`px-4 py-3 text-white rounded-md border-2 mt-1`, styles.input, Platform.OS === 'ios' && styles.iosPicker]}
        >
          <Picker.Item label="Select an option" value="" />
          <Picker.Item label="Enroute" value="enroute" />
          <Picker.Item label="Completed" value="completed" />
        </Picker>

        <TouchableOpacity onPress={updateSessionStatus} style={[tailwind`px-4 py-4 rounded-md border-2 border-white m-5`, styles.button]}>
          {loading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text style={tailwind`text-white text-center`}>Update Status</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default UpdateStatusModal;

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
