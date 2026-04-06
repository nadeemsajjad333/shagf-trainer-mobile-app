import React, { useContext, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Animated } from 'react-native';
import { LanguageContext } from '../context/LanguageContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';

const LanguageSelection = () => {
  const { toggleLanguage, language, translations } = useContext(LanguageContext);
  const navigation = useNavigation();

  useEffect(() => {
    const checkLanguage = async () => {
      const storedToken = await AsyncStorage.getItem('token');
      const storedLanguage = await AsyncStorage.getItem('language');
      if (storedToken && storedLanguage) {
        navigation.navigate('HomeScreen');
      } else if (!storedToken && storedLanguage) {
        navigation.navigate('LoginScreen');
      }
    };
    checkLanguage();
  }, []);

  return (
    <LinearGradient colors={['#114567', '#001A3D']} style={styles.gradient}>
      <View style={styles.container}>
        <Text style={styles.title}>
          {translations[language]?.page30?.translations?.title1 || 'Choose Your Language'}
        </Text>

        <View style={styles.cardContainer}>
          {/* English Card */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => toggleLanguage(false)}
            style={styles.langCard}
          >
            <LinearGradient colors={['#0E2F52', '#153C66']} style={styles.cardGradient}>
              <Image source={require('../assets/icons/en.png')} style={styles.flagIcon} />
              <Text style={styles.langLabel}>
                {translations[language]?.page30?.translations?.label1 || 'English'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Arabic Card */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => toggleLanguage(true)}
            style={styles.langCard}
          >
            <LinearGradient colors={['#0E2F52', '#153C66']} style={styles.cardGradient}>
              <Image source={require('../assets/icons/ar.png')} style={styles.flagIcon} />
              <Text style={styles.langLabel}>
                {translations[language]?.page30?.translations?.label2 || 'العربية'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Proceed Button */}
        <TouchableOpacity
          onPress={() => navigation.navigate('LoginScreen')}
          activeOpacity={0.8}
          style={styles.proceedWrapper}
        >
          <LinearGradient
            colors={['#00BFFF', '#007ACC']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.proceedButton}
          >
            <Text style={styles.proceedText}>
              {translations[language]?.page30?.translations?.button1 || 'Proceed'}
            </Text>
            <Feather
              name={language === 'ar' ? 'arrow-left' : 'arrow-right'}
              size={18}
              color="white"
              style={{ marginLeft: 8 }}
            />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

export default LanguageSelection;

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '88%',
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 40,
    letterSpacing: 0.5,
  },
  cardContainer: {
    flexDirection: 'row',
    gap:10,
    justifyContent: 'space-between',
    width: '100%',
  },
  langCard: {
    flex: 1,
    marginHorizontal: 8,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#00BFFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  cardGradient: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 28,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  flagIcon: {
    width: 50,
    height: 50,
    marginBottom: 12,
  },
  langLabel: {
    color: '#E3F2FD',
    fontSize: 16,
    fontWeight: '600',
  },
  proceedWrapper: {
    width: '60%',
    marginTop: 60,
    borderRadius: 25,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#00BFFF',
  },
  proceedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 25,
  },
  proceedText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
