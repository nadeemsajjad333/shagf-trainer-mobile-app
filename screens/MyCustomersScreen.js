import React, { useContext, useEffect, useState, useCallback } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import tailwind from 'twrnc';
import { Feather } from '@expo/vector-icons';
import Nav from '../components/Nav';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { LanguageContext } from '../context/LanguageContext';
import { API_BASE_URL } from '../env.json';
import moment from 'moment';

// Trainer-facing "My Customers" screen: lists the trainer's ACTIVE customers only
// (those with at least one order whose expiry_date is in the future). Tapping a
// customer opens their detail screen (dates, session counts, measurements).
const MyCustomersScreen = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);
  const t = (ar, en) => (language === 'ar' ? ar : en);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');

  // Collapse the order-centric client-detail response into a list of unique
  // ACTIVE customers, keeping each customer's active orders (latest first).
  const buildActiveCustomers = (orders) => {
    const today = moment().startOf('day');
    const byUser = {};
    (orders || []).forEach((row) => {
      const od = row?.order_data;
      if (!od || !od.user) return;
      // A free-trial session doesn't make someone an active customer (they're just a lead).
      const item = od.orderitems && od.orderitems[0];
      if (item && Number(item.product_id) === 384) return;
      const expiry = od.expiry_date ? moment(od.expiry_date) : null;
      const isActive = expiry ? expiry.isSameOrAfter(today) : false;
      if (!isActive) return;

      const uid = od.user.id;
      if (!byUser[uid]) {
        byUser[uid] = {
          userId: uid,
          name: od.userprofile?.name || od.user?.name || 'Customer',
          mobile: od.user?.mobileno || '',
          gender: od.userprofile?.gender || '',
          orders: [],
        };
      }
      byUser[uid].orders.push(od);
    });

    return Object.values(byUser)
      .map((c) => {
        // latest-expiring active order first
        c.orders.sort((a, b) => moment(b.expiry_date).valueOf() - moment(a.expiry_date).valueOf());
        c.nearestExpiry = c.orders[0]?.expiry_date || null;
        return c;
      })
      .sort((a, b) => moment(a.nearestExpiry).valueOf() - moment(b.nearestExpiry).valueOf());
  };

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;
      const response = await fetch(`${API_BASE_URL}service-provider/client-detail`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 204) {
        setCustomers([]);
        return;
      }
      const data = await response.json();
      if (data.status === 'ok') {
        setCustomers(buildActiveCustomers(data.orders));
      } else {
        setCustomers([]);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      setCustomers([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCustomers();
  };

  const filtered = customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      (c.name || '').toLowerCase().includes(q) ||
      (c.mobile || '').replace(/\D/g, '').includes(q.replace(/\D/g, ''))
    );
  });

  return (
    <View>
      <LinearGradient colors={['#114567', '#001A3D']} style={[tailwind`h-full pt-15`, styles.gradient]}>
        {/* Header (fixed above the virtualized list) */}
        <View style={tailwind`ml-5 mr-5 flex-row justify-between items-center`}>
          <TouchableOpacity onPress={() => navigation.navigate('HomeScreen')}>
            <Feather name={language === 'ar' ? 'arrow-right' : 'arrow-left'} size={24} color="white" style={[tailwind`p-2 rounded-md`, { borderColor: '#557890', backgroundColor: '#557890' }]} />
          </TouchableOpacity>
          <Text style={tailwind`text-white text-lg`}>{t('عملائي', 'My Customers')}</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Search */}
        <View style={tailwind`mt-8 ml-5 mr-5`}>
          <View>
            <TextInput
              style={[tailwind`px-4 py-3 text-white rounded-md border-2`, styles.input, { textAlign: language === 'ar' ? 'right' : 'left' }]}
              placeholder={t('ابحث بالاسم أو الجوال', 'Search by name or phone')}
              placeholderTextColor="#6B7D8E"
              value={search}
              onChangeText={setSearch}
            />
            <Feather name="search" size={22} color="#6B7D8E" style={tailwind`absolute right-4 top-3.5`} />
          </View>
        </View>

        {/* Count */}
        {!loading && (
          <View style={tailwind`mt-6 ml-5 mr-5 flex-row items-center justify-between`}>
            <Text style={tailwind`text-white text-xl`}>{t('العملاء النشطون', 'Active Customers')}</Text>
            <View style={[tailwind`px-3 py-1 rounded-full`, { backgroundColor: '#0E6AAD' }]}>
              <Text style={tailwind`text-white text-sm`}>{filtered.length}</Text>
            </View>
          </View>
        )}

        {/* List (virtualized — only renders visible rows) */}
        {loading ? (
          <ActivityIndicator size="large" color="white" style={tailwind`m-10`} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(c) => String(c.userId)}
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingBottom: 110 }}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={7}
            removeClippedSubviews
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#00BFFF']} tintColor={'#00BFFF'} progressBackgroundColor="#001F3F" />
            }
            renderItem={({ item: c }) => (
              <TouchableOpacity
                onPress={() => navigation.navigate('CustomerDetailScreen', { customer: c })}
                style={[tailwind`mt-4 ml-5 mr-5 p-4 rounded-xl flex-row items-center justify-between`, { backgroundColor: '#041F37', borderColor: '#0E6AAD', borderWidth: 1 }]}
              >
                <View style={tailwind`flex-row items-center`}>
                  <View style={[tailwind`w-11 h-11 rounded-full items-center justify-center`, { backgroundColor: '#114567' }]}>
                    <Feather name="user" size={22} color="#83beea" />
                  </View>
                  <View style={tailwind`${language === 'ar' ? 'mr-3' : 'ml-3'}`}>
                    <Text style={tailwind`text-white text-base`}>{c.name}</Text>
                    <Text style={[tailwind`text-sm mt-0.5`, { color: '#6B7D8E' }]}>{c.mobile}</Text>
                  </View>
                </View>
                <View style={tailwind`items-${language === 'ar' ? 'start' : 'end'}`}>
                  <Text style={[tailwind`text-xs`, { color: '#83beea' }]}>{t('ينتهي', 'Expires')}</Text>
                  <Text style={tailwind`text-white text-xs mt-0.5`}>{c.nearestExpiry ? moment(c.nearestExpiry).format('YYYY-MM-DD') : '—'}</Text>
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={[tailwind`m-5 p-5 rounded-md items-center justify-center`, { height: 300 }]}>
                <Feather name="users" size={72} color="#557890" />
                <Text style={tailwind`text-white text-center mt-4`}>{t('لا يوجد عملاء نشطون', 'No active customers')}</Text>
              </View>
            }
          />
        )}
      </LinearGradient>
      <Nav />
    </View>
  );
};

export default MyCustomersScreen;

const styles = StyleSheet.create({
  gradient: {},
  input: {
    borderColor: '#0E6AAD',
    backgroundColor: '#041F37',
  },
});
