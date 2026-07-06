import React, { useContext, useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import Modal from 'react-native-modal';
import { Feather } from '@expo/vector-icons';
import tailwind from 'twrnc';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LanguageContext } from '../context/LanguageContext';
import { API_BASE_URL } from '../env.json';
import moment from 'moment';

// Package plan builder: one row per session (day 1..N). Written before booking;
// booked sessions map to days by sequence. Each day's plan saves independently.
const OrderPlanModal = ({ visible, onClose, order }) => {
  const { language } = useContext(LanguageContext);
  const t = (ar, en) => (language === 'ar' ? ar : en);
  const [entries, setEntries] = useState([]);
  const [pkg, setPkg] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingDay, setSavingDay] = useState(null);

  const load = useCallback(async () => {
    if (!order?.order_id) return;
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}service-provider/order-plan?order_id=${order.order_id}`, { headers: { Authorization: `Bearer ${token}` } });
      const d = await res.json();
      const data = d?.data ?? d?.result ?? {};
      setPkg(data.package || order.package || '');
      setEntries((data.entries || []).map((e) => ({ ...e })));
    } catch (e) {
      Toast.show({ type: 'error', text1: t('خطأ في التحميل', 'Load error') });
    } finally { setLoading(false); }
  }, [order]);

  useEffect(() => { if (visible) load(); }, [visible, load]);

  const setDayText = (day, val) => setEntries((prev) => prev.map((e) => e.day_number === day ? { ...e, plan_text: val, dirty: true } : e));

  const saveDay = async (entry) => {
    setSavingDay(entry.day_number);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}service-provider/order-plan`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ order_id: order.order_id, day_number: entry.day_number, plan_text: entry.plan_text || '' }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && (d.status === 'ok' || d.statuscode == 200)) {
        setEntries((prev) => prev.map((e) => e.day_number === entry.day_number ? { ...e, dirty: false } : e));
        Toast.show({ type: 'success', text1: t('تم حفظ اليوم', 'Day saved') });
      } else { Toast.show({ type: 'error', text1: t('تعذّر الحفظ', 'Could not save') }); }
    } catch (e) { Toast.show({ type: 'error', text1: t('خطأ في الاتصال', 'Network error') }); }
    finally { setSavingDay(null); }
  };

  const statusLabel = (s) => {
    const map = { completed: t('مكتملة', 'Completed'), confirmed: t('مؤكدة', 'Confirmed'), scheduled: t('مجدولة', 'Scheduled'), enroute: t('في الطريق', 'En route'), arrived: t('وصل', 'Arrived') };
    return map[s] || s;
  };

  return (
    <Modal isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} style={styles.modal} useNativeDriver avoidKeyboard>
      <View style={[tailwind`rounded-t-2xl`, { backgroundColor: '#001A3D', maxHeight: '90%' }]}>
        {/* header */}
        <View style={tailwind`flex-row items-center justify-between p-5 pb-2`}>
          <View style={tailwind`flex-1`}>
            <Text style={tailwind`text-white text-lg`}>{t('خطة الباقة', 'Package Plan')}</Text>
            <Text style={[tailwind`text-xs mt-0.5`, { color: '#83beea' }]}>{pkg} · {entries.length} {t('حصة', 'sessions')}</Text>
          </View>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Feather name="x" size={24} color="#83beea" />
          </TouchableOpacity>
        </View>
        <Text style={[tailwind`text-xs px-5 mb-2`, { color: '#6B7D8E' }]}>{t('اكتب خطة كل حصة (شهري/أسبوعي). لما يحجز العميل تنربط بالخانة بالترتيب.', 'Write each session\'s plan. As the customer books, sessions link to days in order.')}</Text>

        {loading ? (
          <ActivityIndicator size="large" color="white" style={tailwind`m-8`} />
        ) : (
          <ScrollView style={{ maxHeight: 520 }} keyboardShouldPersistTaps="handled" contentContainerStyle={tailwind`px-4 pb-6`}>
            {entries.map((e) => (
              <View key={e.day_number} style={[tailwind`mt-3 p-3 rounded-xl`, { backgroundColor: '#041F37', borderColor: e.session ? '#33B978' : '#0E6AAD', borderWidth: 1 }]}>
                <View style={tailwind`flex-row items-center justify-between mb-2`}>
                  <Text style={tailwind`text-white`}>{t('اليوم', 'Day')} {e.day_number}</Text>
                  {e.session ? (
                    <View style={[tailwind`px-2 py-0.5 rounded-full flex-row items-center`, { backgroundColor: '#114567' }]}>
                      <Feather name="check-circle" size={12} color="#33B978" />
                      <Text style={[tailwind`text-xs ${language === 'ar' ? 'mr-1' : 'ml-1'}`, { color: '#33B978' }]}>
                        {moment(e.session.date).format('MM-DD')} · {statusLabel(e.session.status)}
                      </Text>
                    </View>
                  ) : (
                    <Text style={[tailwind`text-xs`, { color: '#557890' }]}>{t('غير محجوزة', 'Not booked')}</Text>
                  )}
                </View>
                <TextInput
                  style={[tailwind`px-3 py-2 text-white rounded-md border`, { borderColor: '#0E6AAD', backgroundColor: '#001A3D', minHeight: 60, textAlign: language === 'ar' ? 'right' : 'left', textAlignVertical: 'top' }]}
                  multiline
                  placeholder={t('خطة هذا اليوم...', 'This day\'s plan...')}
                  placeholderTextColor="#557890"
                  value={e.plan_text}
                  onChangeText={(v) => setDayText(e.day_number, v)}
                />
                {e.dirty && (
                  <TouchableOpacity onPress={() => saveDay(e)} disabled={savingDay === e.day_number} style={[tailwind`mt-2 py-2 rounded-lg items-center flex-row justify-center`, { backgroundColor: '#0E6AAD' }]}>
                    {savingDay === e.day_number && <ActivityIndicator color="white" size="small" style={tailwind`${language === 'ar' ? 'ml-2' : 'mr-2'}`} />}
                    <Text style={tailwind`text-white text-sm`}>{t('حفظ اليوم', 'Save Day')}</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
            {entries.length === 0 && <Text style={[tailwind`text-center mt-6`, { color: '#6B7D8E' }]}>{t('لا توجد حصص في الباقة', 'No sessions in package')}</Text>}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
};

export default OrderPlanModal;

const styles = StyleSheet.create({ modal: { justifyContent: 'flex-end', margin: 0 } });
