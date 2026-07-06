import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import Modal from 'react-native-modal';
import { Feather } from '@expo/vector-icons';
import tailwind from 'twrnc';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LanguageContext } from '../context/LanguageContext';
import { API_BASE_URL } from '../env.json';
import { MEASUREMENT_FIELDS } from '../utils/measurements';

// Self-contained add-measurement form (react-native-modal). Posts a new body
// measurement for the given customer to the existing health-profile endpoint.
const AddMeasurementModal = ({ visible, onClose, userId, onSaved }) => {
  const { language } = useContext(LanguageContext);
  const t = (ar, en) => (language === 'ar' ? ar : en);

  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);

  const setField = (key, val) => {
    // keep digits + one decimal point only
    const clean = val.replace(/[^0-9.]/g, '');
    setValues((prev) => ({ ...prev, [key]: clean }));
  };

  const reset = () => setValues({});

  const handleClose = () => {
    if (saving) return;
    reset();
    onClose && onClose();
  };

  const handleSave = async () => {
    // require at least one filled field
    const filled = Object.entries(values).filter(([, v]) => v !== '' && v !== undefined);
    if (filled.length === 0) {
      Toast.show({ type: 'error', text1: t('أدخل قياساً واحداً على الأقل', 'Enter at least one measurement') });
      return;
    }
    setSaving(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const body = { user_id: userId };
      filled.forEach(([k, v]) => {
        body[k] = parseFloat(v);
      });
      const response = await fetch(`${API_BASE_URL}service-provider/customer/health-profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && (data.status === 'ok' || data.status === 'success' || data.statuscode == 200)) {
        Toast.show({ type: 'success', text1: t('تم حفظ القياس', 'Measurement saved') });
        reset();
        onSaved && onSaved();
      } else {
        Toast.show({ type: 'error', text1: t('تعذّر الحفظ', 'Could not save'), text2: data.message || '' });
        setSaving(false);
      }
    } catch (error) {
      console.error('Error saving measurement:', error);
      Toast.show({ type: 'error', text1: t('خطأ في الاتصال', 'Network error') });
      setSaving(false);
    } finally {
      // if onSaved unmounts the modal, saving state no longer matters
      setSaving(false);
    }
  };

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={handleClose}
      onBackButtonPress={handleClose}
      style={styles.modal}
      useNativeDriver
      avoidKeyboard
    >
      <View style={[tailwind`rounded-t-2xl p-5`, { backgroundColor: '#001A3D', maxHeight: '88%' }]}>
        <View style={tailwind`flex-row items-center justify-between mb-1`}>
          <Text style={tailwind`text-white text-lg`}>{t('إضافة قياس جديد', 'Add Measurement')}</Text>
          <TouchableOpacity onPress={handleClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Feather name="x" size={24} color="#83beea" />
          </TouchableOpacity>
        </View>
        <Text style={[tailwind`text-xs mb-4`, { color: '#6B7D8E' }]}>{t('عبّئ ما تريد قياسه — الحقول اختيارية', 'Fill only what you measured — all fields optional')}</Text>

        <ScrollView keyboardShouldPersistTaps="handled">
          <View style={tailwind`flex-row flex-wrap justify-between`}>
            {MEASUREMENT_FIELDS.map((f) => (
              <View key={f.key} style={[tailwind`mb-3`, { width: '48%' }]}>
                <Text style={[tailwind`text-xs mb-1`, { color: '#B3B3B3', textAlign: language === 'ar' ? 'right' : 'left' }]}>{t(f.ar, f.en)}</Text>
                <TextInput
                  style={[tailwind`px-3 py-2 text-white rounded-md border`, { borderColor: '#0E6AAD', backgroundColor: '#041F37', textAlign: language === 'ar' ? 'right' : 'left' }]}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#557890"
                  value={values[f.key] || ''}
                  onChangeText={(v) => setField(f.key, v)}
                />
              </View>
            ))}
          </View>
        </ScrollView>

        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          style={[tailwind`mt-3 py-4 rounded-xl items-center flex-row justify-center`, { backgroundColor: saving ? '#0E6AAD99' : '#0E6AAD' }]}
        >
          {saving && <ActivityIndicator color="white" style={tailwind`${language === 'ar' ? 'ml-2' : 'mr-2'}`} />}
          <Text style={tailwind`text-white text-base`}>{t('حفظ القياس', 'Save Measurement')}</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

export default AddMeasurementModal;

const styles = StyleSheet.create({
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
});
