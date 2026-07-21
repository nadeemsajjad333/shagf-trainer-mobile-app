import React, { useContext, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import Modal from 'react-native-modal';
import { Feather } from '@expo/vector-icons';
import tailwind from 'twrnc';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LanguageContext } from '../context/LanguageContext';
import { API_BASE_URL } from '../env.json';
import moment from 'moment';

// Edit/save the free-text plan for a single session (slot). POSTs to service-provider/session-plan.
const SessionPlanModal = ({ visible, onClose, session, onSaved }) => {
  const { language } = useContext(LanguageContext);
  const t = (ar, en) => (language === 'ar' ? ar : en);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setText(session?.plan || '');
  }, [session]);

  const save = async () => {
    if (!session?.id) return;
    setSaving(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}service-provider/session-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ session_id: session.id, plan: text }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && (data.status === 'ok' || data.status === 'success' || data.statuscode == 200)) {
        Toast.show({ type: 'success', text1: t('تم حفظ الخطة', 'Plan saved') });
        onSaved && onSaved(session.id, text);
      } else {
        Toast.show({ type: 'error', text1: t('تعذّر الحفظ', 'Could not save'), text2: data.message || '' });
        setSaving(false);
      }
    } catch (e) {
      Toast.show({ type: 'error', text1: t('خطأ في الاتصال', 'Network error') });
      setSaving(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} style={styles.modal} useNativeDriver avoidKeyboard>
      <View style={[tailwind`rounded-t-2xl p-5`, { backgroundColor: '#001A3D' }]}>
        <View style={tailwind`flex-row items-center justify-between mb-1`}>
          <Text style={tailwind`text-white text-lg`}>{t('خطة الحصة', 'Session Plan')}</Text>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Feather name="x" size={24} color="#83beea" />
          </TouchableOpacity>
        </View>
        {session ? (
          <Text style={[tailwind`text-xs mb-3`, { color: '#6B7D8E' }]}>
            {moment(session.date).format('YYYY-MM-DD')} · {session.time ? moment(session.time, 'HH:mm:ss').format('hh:mm A') : ''} · {session.status}
          </Text>
        ) : null}
        <TextInput
          style={[tailwind`px-3 py-3 text-white rounded-md border`, { borderColor: '#0E6AAD', backgroundColor: '#041F37', minHeight: 120, textAlign: language === 'ar' ? 'right' : 'left', textAlignVertical: 'top' }]}
          multiline
          placeholder={t('اكتب خطة هذه الحصة... (تمارين، تغذية، ملاحظات)', 'Write this session\'s plan... (exercises, nutrition, notes)')}
          placeholderTextColor="#557890"
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity onPress={save} disabled={saving} style={[tailwind`mt-4 py-4 rounded-xl items-center flex-row justify-center`, { backgroundColor: saving ? '#0E6AAD99' : '#0E6AAD' }]}>
          {saving && <ActivityIndicator color="white" style={tailwind`${language === 'ar' ? 'ml-2' : 'mr-2'}`} />}
          <Text style={tailwind`text-white text-base`}>{t('حفظ الخطة', 'Save Plan')}</Text>
        </TouchableOpacity>
        <View style={tailwind`h-2`} />
      </View>
    </Modal>
  );
};

export default SessionPlanModal;

const styles = StyleSheet.create({ modal: { justifyContent: 'flex-end', margin: 0 } });
