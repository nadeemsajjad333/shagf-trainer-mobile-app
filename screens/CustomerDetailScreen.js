import React, { useContext, useEffect, useState, useCallback } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View, Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import tailwind from 'twrnc';
import { Feather } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import Toast from 'react-native-toast-message';
import Nav from '../components/Nav';
import AddMeasurementModal from '../modals/AddMeasurementModal';
import SessionPlanModal from '../modals/SessionPlanModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LanguageContext } from '../context/LanguageContext';
import { API_BASE_URL } from '../env.json';
import moment from 'moment';
import { MEASUREMENT_FIELDS } from '../utils/measurements';

// PARQ questions (6) — standard readiness questions, shown if the customer answered.
const PARQ_Q = [
  { ar: 'هل أخبرك طبيبك أن لديك مشكلة في القلب؟', en: 'Heart condition diagnosed by a doctor?' },
  { ar: 'هل تشعر بألم في الصدر عند النشاط البدني؟', en: 'Chest pain during physical activity?' },
  { ar: 'ألم في الصدر أو دوخة في الشهر الماضي؟', en: 'Chest pain / dizziness in the past month?' },
  { ar: 'هل لديك مشكلة في العظام أو المفاصل؟', en: 'Bone or joint problem?' },
  { ar: 'هل تأخذ أدوية للضغط أو القلب؟', en: 'Blood pressure / heart medication?' },
  { ar: 'أي سبب آخر يمنعك من ممارسة الرياضة؟', en: 'Any other reason not to exercise?' },
];

const CustomerDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { language } = useContext(LanguageContext);
  const t = (ar, en) => (language === 'ar' ? ar : en);

  const customer = route.params?.customer || {};
  const orders = (customer.orders && customer.orders.length ? customer.orders : []);

  const [measurements, setMeasurements] = useState([]);
  const [extra, setExtra] = useState(null); // { dob, age, custom_goal, goals, parq, sessions }
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [measureModal, setMeasureModal] = useState(false);
  const [planSession, setPlanSession] = useState(null);

  // ---- phone helpers ----
  const rawMobile = customer.mobile || '';
  const digits = rawMobile.replace(/\D/g, '');
  const intl = digits.startsWith('966') ? digits
    : digits.length === 9 ? '966' + digits
    : digits.startsWith('0') ? '966' + digits.replace(/^0+/, '')
    : digits;
  const callNow = () => rawMobile && Linking.openURL(`tel:${rawMobile}`);
  const whatsapp = () => intl && Linking.openURL(`https://wa.me/${intl}`);
  const copyNumber = async () => {
    await Clipboard.setStringAsync(rawMobile);
    Toast.show({ type: 'success', text1: t('تم نسخ الرقم', 'Number copied') });
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token || !customer.userId) return;
      const headers = { Authorization: `Bearer ${token}` };

      // extra: age, goal, parq, sessions(+plan)
      try {
        const exRes = await fetch(`${API_BASE_URL}service-provider/customer-detail-extra?user_id=${customer.userId}`, { headers });
        if (exRes.ok) {
          const d = await exRes.json();
          setExtra(d.data ?? d.result ?? d ?? null);
        }
      } catch (e) { /* extra optional */ }

      // measurements history (fallback to latest)
      let list = [];
      const histRes = await fetch(`${API_BASE_URL}service-provider/health-profile-history?user_id=${customer.userId}`, { headers });
      if (histRes.ok) {
        const d = await histRes.json();
        const payload = d?.data ?? d?.result ?? [];
        list = Array.isArray(payload) ? payload : [];
      } else {
        const latestRes = await fetch(`${API_BASE_URL}service-provider/get-health-profile?user_id=${customer.userId}`, { headers });
        if (latestRes.ok) { const d = await latestRes.json(); const s = d?.data ?? d?.result ?? null; list = s ? [s] : []; }
      }
      list.sort((a, b) => moment(b.created_at || 0).valueOf() - moment(a.created_at || 0).valueOf());
      setMeasurements(list);
    } catch (e) {
      console.error('detail fetch error', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [customer.userId]);

  useEffect(() => { fetchAll(); }, [fetchAll]);
  const onRefresh = async () => { setRefreshing(true); await fetchAll(); };

  const age = extra?.age;
  const goalText = [
    ...((extra?.goals || []).map((g) => (language === 'ar' ? (g.title_ar || g.title) : g.title))),
    ...(extra?.custom_goal ? [extra.custom_goal] : []),
  ].filter(Boolean).join('، ');

  const parq = extra?.parq;
  const sessions = extra?.sessions || [];

  const StatCard = ({ value, label, color }) => (
    <View style={[tailwind`flex-1 mx-1 py-3 rounded-xl items-center`, { backgroundColor: '#041F37', borderColor: color, borderWidth: 1 }]}>
      <Text style={[tailwind`text-xl`, { color }]}>{value}</Text>
      <Text style={[tailwind`text-xs mt-1 text-center`, { color: '#B3B3B3' }]}>{label}</Text>
    </View>
  );

  const iconBtn = (icon, label, onPress, bg) => (
    <TouchableOpacity onPress={onPress} style={[tailwind`flex-1 mx-1 py-2 rounded-lg items-center flex-row justify-center`, { backgroundColor: bg }]}>
      <Feather name={icon} size={15} color="white" />
      <Text style={tailwind`text-white text-xs ${language === 'ar' ? 'mr-1' : 'ml-1'}`}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View>
      <LinearGradient colors={['#114567', '#001A3D']} style={tailwind`h-full pt-15`}>
        <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#00BFFF']} tintColor={'#00BFFF'} progressBackgroundColor="#001F3F" />}>
          {/* Header */}
          <View style={tailwind`ml-5 mr-5 flex-row justify-between items-center`}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Feather name={language === 'ar' ? 'arrow-right' : 'arrow-left'} size={24} color="white" style={[tailwind`p-2 rounded-md`, { backgroundColor: '#557890' }]} />
            </TouchableOpacity>
            <Text style={tailwind`text-white text-lg`}>{t('تفاصيل العميل', 'Customer Details')}</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Identity */}
          <View style={tailwind`items-center mt-5`}>
            <View style={[tailwind`w-16 h-16 rounded-full items-center justify-center`, { backgroundColor: '#114567' }]}>
              <Feather name="user" size={30} color="#83beea" />
            </View>
            <Text style={tailwind`text-white text-xl mt-3`}>{customer.name}</Text>
            {/* mobile + ID */}
            <View style={tailwind`flex-row items-center mt-1`}>
              <Text style={[tailwind`text-sm`, { color: '#6B7D8E' }]}>{rawMobile}</Text>
              <Text style={[tailwind`text-xs ${language === 'ar' ? 'mr-2' : 'ml-2'} px-2 py-0.5 rounded-full`, { color: '#83beea', backgroundColor: '#041F37' }]}>ID {customer.userId}</Text>
            </View>
            {/* age + goal */}
            <View style={tailwind`flex-row flex-wrap justify-center mt-2 px-5`}>
              {age != null && (
                <View style={[tailwind`px-3 py-1 rounded-full m-1 flex-row items-center`, { backgroundColor: '#041F37' }]}>
                  <Feather name="calendar" size={12} color="#83beea" />
                  <Text style={tailwind`text-white text-xs ${language === 'ar' ? 'mr-1' : 'ml-1'}`}>{t('العمر', 'Age')}: {age}</Text>
                </View>
              )}
              {!!goalText && (
                <View style={[tailwind`px-3 py-1 rounded-full m-1 flex-row items-center`, { backgroundColor: '#041F37' }]}>
                  <Feather name="target" size={12} color="#33B978" />
                  <Text style={tailwind`text-white text-xs ${language === 'ar' ? 'mr-1' : 'ml-1'}`}>{goalText}</Text>
                </View>
              )}
            </View>
            {/* phone actions */}
            <View style={tailwind`flex-row mt-3 px-5 w-full`}>
              {iconBtn('phone', t('اتصال', 'Call'), callNow, '#33B978')}
              {iconBtn('message-circle', t('واتساب', 'WhatsApp'), whatsapp, '#25D366')}
              {iconBtn('copy', t('نسخ', 'Copy'), copyNumber, '#0E6AAD')}
            </View>
          </View>

          {/* Packages (all active) */}
          <Text style={tailwind`text-white text-lg mt-6 mx-5`}>{t('الباقات', 'Packages')} ({orders.length})</Text>
          {orders.map((o, i) => {
            const given = o.completed_sessions ?? o.taken_sessions ?? 0;
            const scheduled = o.scheduled_sessions ?? 0;
            const remaining = o.remaining_sessions ?? 0;
            const total = o.total_sessions ?? given + scheduled + remaining;
            return (
              <View key={o.id || i} style={[tailwind`mt-3 mx-5 p-4 rounded-xl`, { backgroundColor: '#041F37', borderColor: '#0E6AAD', borderWidth: 1 }]}>
                <View style={tailwind`flex-row justify-between items-center mb-2`}>
                  <Text style={tailwind`text-white`}>{t('باقة', 'Package')} {i + 1}</Text>
                  <Text style={[tailwind`text-xs`, { color: '#83beea' }]}>{t('إجمالي', 'Total')}: {total}</Text>
                </View>
                <View style={tailwind`flex-row justify-between mb-2`}>
                  <Text style={[tailwind`text-xs`, { color: '#6B7D8E' }]}>{t('من', 'From')} {o.date_of_purchase ? moment(o.date_of_purchase).format('YYYY-MM-DD') : '—'}</Text>
                  <Text style={[tailwind`text-xs`, { color: '#6B7D8E' }]}>{t('إلى', 'To')} {o.expiry_date ? moment(o.expiry_date).format('YYYY-MM-DD') : '—'}</Text>
                </View>
                <View style={tailwind`flex-row`}>
                  <StatCard value={given} label={t('المعطاة', 'Given')} color="#33B978" />
                  <StatCard value={scheduled} label={t('المجدولة', 'Scheduled')} color="#359EFF" />
                  <StatCard value={remaining} label={t('المتبقية', 'Remaining')} color="#F2B01E" />
                </View>
              </View>
            );
          })}

          {/* PARQ / special conditions */}
          {parq && (
            <View style={tailwind`mt-6 mx-5`}>
              <Text style={tailwind`text-white text-lg mb-2`}>{t('الحالة الصحية (PARQ)', 'Health readiness (PARQ)')}</Text>
              <View style={[tailwind`p-4 rounded-xl`, { backgroundColor: '#041F37' }]}>
                {PARQ_Q.map((q, idx) => {
                  const ans = parq[`q${idx + 1}`];
                  const txt = parq[`q${idx + 1}_text`];
                  if (ans == null || ans === '') return null;
                  const isYes = String(ans).toLowerCase() === 'yes';
                  return (
                    <View key={idx} style={[tailwind`mb-2 pb-2`, { borderBottomWidth: 1, borderBottomColor: '#0E6AAD40' }]}>
                      <View style={tailwind`flex-row justify-between items-start`}>
                        <Text style={[tailwind`text-xs flex-1`, { color: '#B3B3B3' }]}>{t(q.ar, q.en)}</Text>
                        <Text style={[tailwind`text-xs ${language === 'ar' ? 'mr-2' : 'ml-2'} px-2 py-0.5 rounded`, { color: '#fff', backgroundColor: isYes ? '#A63D29' : '#2C7A55' }]}>
                          {isYes ? t('نعم', 'Yes') : t('لا', 'No')}
                        </Text>
                      </View>
                      {!!txt && <Text style={[tailwind`text-xs mt-1`, { color: '#83beea' }]}>{txt}</Text>}
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* Plan per session */}
          <Text style={tailwind`text-white text-lg mt-6 mx-5`}>{t('الخطة (لكل حصة)', 'Plan (per session)')}</Text>
          {sessions.length > 0 ? (
            sessions.slice(0, 40).map((s) => (
              <TouchableOpacity key={s.id} onPress={() => setPlanSession(s)} style={[tailwind`mt-2 mx-5 p-3 rounded-xl`, { backgroundColor: '#041F37', borderColor: '#0E6AAD', borderWidth: 1 }]}>
                <View style={tailwind`flex-row justify-between items-center`}>
                  <Text style={[tailwind`text-sm`, { color: '#83beea' }]}>{moment(s.date).format('YYYY-MM-DD')} · {s.time ? moment(s.time, 'HH:mm:ss').format('hh:mm A') : ''}</Text>
                  <View style={tailwind`flex-row items-center`}>
                    <Text style={[tailwind`text-xs ${language === 'ar' ? 'ml-2' : 'mr-2'}`, { color: '#6B7D8E' }]}>{s.status}</Text>
                    <Feather name={s.plan ? 'edit-3' : 'plus-circle'} size={16} color={s.plan ? '#33B978' : '#557890'} />
                  </View>
                </View>
                <Text style={[tailwind`text-sm mt-1`, { color: s.plan ? '#fff' : '#557890' }]} numberOfLines={2}>
                  {s.plan || t('اضغط لإضافة خطة لهذه الحصة', 'Tap to add a plan for this session')}
                </Text>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={[tailwind`mx-5 mt-2`, { color: '#6B7D8E' }]}>{t('لا توجد حصص', 'No sessions')}</Text>
          )}

          {/* Measurements */}
          <View style={tailwind`flex-row items-center justify-between mt-8 mx-5`}>
            <Text style={tailwind`text-white text-lg`}>{t('القياسات', 'Measurements')}</Text>
            <TouchableOpacity onPress={() => setMeasureModal(true)} style={[tailwind`flex-row items-center px-3 py-2 rounded-lg`, { backgroundColor: '#0E6AAD' }]}>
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
                  <Text style={[tailwind`text-xs`, { color: '#83beea' }]}>{m.created_at ? moment(m.created_at).format('YYYY-MM-DD') : t('قياس', 'Measurement')}</Text>
                  {idx === 0 && <View style={[tailwind`px-2 py-0.5 rounded-full`, { backgroundColor: '#114567' }]}><Text style={[tailwind`text-xs`, { color: '#83beea' }]}>{t('الأحدث', 'Latest')}</Text></View>}
                </View>
                <View style={tailwind`flex-row flex-wrap`}>
                  {MEASUREMENT_FIELDS.filter((f) => m[f.key] != null && m[f.key] !== '').map((f) => (
                    <View key={f.key} style={tailwind`w-1/2 mb-2`}>
                      <Text style={[tailwind`text-xs`, { color: '#6B7D8E' }]}>{t(f.ar, f.en)}</Text>
                      <Text style={tailwind`text-white text-sm mt-0.5`}>{m[f.key]}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))
          ) : (
            <View style={tailwind`items-center mt-4`}>
              <Feather name="activity" size={48} color="#557890" />
              <Text style={[tailwind`mt-2`, { color: '#6B7D8E' }]}>{t('لا توجد قياسات بعد', 'No measurements yet')}</Text>
            </View>
          )}

          <View style={tailwind`mb-25`} />
        </ScrollView>
      </LinearGradient>

      <AddMeasurementModal
        visible={measureModal}
        onClose={() => setMeasureModal(false)}
        userId={customer.userId}
        onSaved={() => { setMeasureModal(false); fetchAll(); }}
      />
      <SessionPlanModal
        visible={!!planSession}
        session={planSession}
        onClose={() => setPlanSession(null)}
        onSaved={(sessionId, plan) => {
          setExtra((prev) => prev ? { ...prev, sessions: (prev.sessions || []).map((x) => x.id === sessionId ? { ...x, plan } : x) } : prev);
          setPlanSession(null);
        }}
      />
      <Nav />
    </View>
  );
};

export default CustomerDetailScreen;

const styles = StyleSheet.create({});
