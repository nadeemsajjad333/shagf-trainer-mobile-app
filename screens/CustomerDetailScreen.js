import React, { useContext, useEffect, useState, useCallback } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import tailwind from 'twrnc';
import { Feather } from '@expo/vector-icons';
import Nav from '../components/Nav';
import AddMeasurementModal from '../modals/AddMeasurementModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LanguageContext } from '../context/LanguageContext';
import { API_BASE_URL } from '../env.json';
import moment from 'moment';
import { MEASUREMENT_FIELDS } from '../utils/measurements';

const CustomerDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { language } = useContext(LanguageContext);
  const t = (ar, en) => (language === 'ar' ? ar : en);

  const customer = route.params?.customer || {};
  const order = (customer.orders && customer.orders[0]) || {};

  const [measurements, setMeasurements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  // Sessions: "given" = completed, plus scheduled and remaining. The backend
  // returns completed_sessions/scheduled_sessions per order; fall back to the
  // taken/remaining fields if an older backend is deployed.
  const given = order.completed_sessions ?? order.taken_sessions ?? 0;
  const scheduled = order.scheduled_sessions ?? 0;
  const remaining = order.remaining_sessions ?? 0;
  const total = order.total_sessions ?? given + scheduled + remaining;

  const fetchMeasurements = useCallback(async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token || !customer.userId) return;
      // Prefer full history; gracefully fall back to the single latest record.
      let list = [];
      const histRes = await fetch(`${API_BASE_URL}service-provider/health-profile-history?user_id=${customer.userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (histRes.ok) {
        const data = await histRes.json();
        const payload = data?.data ?? data?.result ?? [];
        list = Array.isArray(payload) ? payload : [];
      } else {
        const latestRes = await fetch(`${API_BASE_URL}service-provider/get-health-profile?user_id=${customer.userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (latestRes.ok) {
          const data = await latestRes.json();
          const single = data?.data ?? data?.result ?? null;
          list = single ? [single] : [];
        }
      }
      list.sort((a, b) => moment(b.created_at || 0).valueOf() - moment(a.created_at || 0).valueOf());
      setMeasurements(list);
    } catch (error) {
      console.error('Error fetching measurements:', error);
      setMeasurements([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [customer.userId]);

  useEffect(() => {
    fetchMeasurements();
  }, [fetchMeasurements]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMeasurements();
  };

  const StatCard = ({ value, label, color }) => (
    <View style={[tailwind`flex-1 mx-1 py-4 rounded-xl items-center`, { backgroundColor: '#041F37', borderColor: color, borderWidth: 1 }]}>
      <Text style={[tailwind`text-2xl`, { color }]}>{value}</Text>
      <Text style={[tailwind`text-xs mt-1 text-center px-1`, { color: '#B3B3B3' }]}>{label}</Text>
    </View>
  );

  const InfoRow = ({ icon, label, value }) => (
    <View style={tailwind`flex-row items-center justify-between py-2`}>
      <View style={tailwind`flex-row items-center`}>
        <Feather name={icon} size={16} color="#83beea" />
        <Text style={[tailwind`${language === 'ar' ? 'mr-2' : 'ml-2'} text-sm`, { color: '#B3B3B3' }]}>{label}</Text>
      </View>
      <Text style={tailwind`text-white text-sm`}>{value}</Text>
    </View>
  );

  return (
    <View>
      <LinearGradient colors={['#114567', '#001A3D']} style={tailwind`h-full pt-15`}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#00BFFF']} tintColor={'#00BFFF'} progressBackgroundColor="#001F3F" />}
        >
          {/* Header */}
          <View style={tailwind`ml-5 mr-5 flex-row justify-between items-center`}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Feather name={language === 'ar' ? 'arrow-right' : 'arrow-left'} size={24} color="white" style={[tailwind`p-2 rounded-md`, { backgroundColor: '#557890' }]} />
            </TouchableOpacity>
            <Text style={tailwind`text-white text-lg`}>{t('تفاصيل العميل', 'Customer Details')}</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Customer identity */}
          <View style={tailwind`items-center mt-6`}>
            <View style={[tailwind`w-16 h-16 rounded-full items-center justify-center`, { backgroundColor: '#114567' }]}>
              <Feather name="user" size={30} color="#83beea" />
            </View>
            <Text style={tailwind`text-white text-xl mt-3`}>{customer.name}</Text>
            <Text style={[tailwind`text-sm mt-1`, { color: '#6B7D8E' }]}>{customer.mobile}</Text>
          </View>

          {/* Subscription dates */}
          <View style={[tailwind`mt-6 mx-5 p-4 rounded-xl`, { backgroundColor: '#041F37' }]}>
            <Text style={[tailwind`text-xs mb-2`, { color: '#83beea' }]}>{t('الاشتراك', 'Subscription')}</Text>
            <InfoRow icon="play-circle" label={t('تاريخ البداية', 'Start date')} value={order.date_of_purchase ? moment(order.date_of_purchase).format('YYYY-MM-DD') : '—'} />
            <InfoRow icon="stop-circle" label={t('تاريخ النهاية', 'End date')} value={order.expiry_date ? moment(order.expiry_date).format('YYYY-MM-DD') : '—'} />
            <InfoRow icon="layers" label={t('إجمالي الحصص', 'Total sessions')} value={total} />
          </View>

          {/* Session counters */}
          <Text style={tailwind`text-white text-lg mt-6 mx-5`}>{t('الحصص', 'Sessions')}</Text>
          <View style={tailwind`flex-row mt-3 mx-4`}>
            <StatCard value={given} label={t('المعطاة', 'Given')} color="#33B978" />
            <StatCard value={scheduled} label={t('المجدولة', 'Scheduled')} color="#359EFF" />
            <StatCard value={remaining} label={t('المتبقية', 'Remaining')} color="#F2B01E" />
          </View>

          {/* Measurements */}
          <View style={tailwind`flex-row items-center justify-between mt-8 mx-5`}>
            <Text style={tailwind`text-white text-lg`}>{t('القياسات', 'Measurements')}</Text>
            <TouchableOpacity
              onPress={() => setModalVisible(true)}
              style={[tailwind`flex-row items-center px-3 py-2 rounded-lg`, { backgroundColor: '#0E6AAD' }]}
            >
              <Feather name="plus" size={16} color="white" />
              <Text style={tailwind`text-white text-sm ${language === 'ar' ? 'mr-1' : 'ml-1'}`}>{t('إضافة قياس', 'Add')}</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color="white" style={tailwind`m-8`} />
          ) : measurements.length > 0 ? (
            measurements.map((m, idx) => (
              <View key={m.id || idx} style={[tailwind`mt-3 mx-5 p-4 rounded-xl`, { backgroundColor: '#041F37', borderColor: '#0E6AAD', borderWidth: 1 }]}>
                <View style={tailwind`flex-row items-center justify-between mb-3`}>
                  <Text style={[tailwind`text-xs`, { color: '#83beea' }]}>
                    {m.created_at ? moment(m.created_at).format('YYYY-MM-DD') : t('قياس', 'Measurement')}
                  </Text>
                  {idx === 0 && (
                    <View style={[tailwind`px-2 py-0.5 rounded-full`, { backgroundColor: '#114567' }]}>
                      <Text style={[tailwind`text-xs`, { color: '#83beea' }]}>{t('الأحدث', 'Latest')}</Text>
                    </View>
                  )}
                </View>
                <View style={tailwind`flex-row flex-wrap`}>
                  {MEASUREMENT_FIELDS.filter((f) => m[f.key] !== null && m[f.key] !== undefined && m[f.key] !== '').map((f) => (
                    <View key={f.key} style={tailwind`w-1/2 mb-2`}>
                      <Text style={[tailwind`text-xs`, { color: '#6B7D8E' }]}>{t(f.ar, f.en)}</Text>
                      <Text style={tailwind`text-white text-sm mt-0.5`}>{m[f.key]}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))
          ) : (
            <View style={tailwind`items-center mt-6 mb-2`}>
              <Feather name="activity" size={54} color="#557890" />
              <Text style={[tailwind`mt-3`, { color: '#6B7D8E' }]}>{t('لا توجد قياسات بعد', 'No measurements yet')}</Text>
            </View>
          )}

          <View style={tailwind`mb-25`} />
        </ScrollView>
      </LinearGradient>

      <AddMeasurementModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        userId={customer.userId}
        onSaved={() => {
          setModalVisible(false);
          fetchMeasurements();
        }}
      />
      <Nav />
    </View>
  );
};

export default CustomerDetailScreen;

const styles = StyleSheet.create({});
