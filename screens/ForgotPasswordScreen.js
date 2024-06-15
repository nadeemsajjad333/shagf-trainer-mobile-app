import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import tailwind from 'twrnc';
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { LanguageContext } from '../context/LanguageContext';

const ForgotPasswordScreen = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);

  const [mobileNumber, setMobileNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [passwordVisible, setPasswordVisible] = useState(false);


  useEffect(() => {
    let timer;
    if (otpSent && resendTimer > 0) {
      timer = setInterval(() => setResendTimer(resendTimer - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [otpSent, resendTimer]);

  const sendOtp = () => {
    setOtpSent(true);
    setResendTimer(30);
    // Implement your OTP sending logic here
  };

  const resetPassword = () => {
    // Implement your password reset logic here
  };

  return (
    <SafeAreaView>
      <LinearGradient
        colors={['#114567', '#001A3D']}
        style={[tailwind`h-full`, styles.gradient]}
      >

        <View style={tailwind`ml-5 mr-5 flex-row justify-between items-center`}>
          <TouchableOpacity onPress={() => navigation.navigate('LoginScreen')}>
            <Feather name={language == 'ar' ? "arrow-right" : "arrow-left"} size={24} color="white" style={[tailwind`p-2 rounded-md`, { borderColor: '#557890', backgroundColor: '#557890' }]} />
          </TouchableOpacity>
          <View>
            <Text style={tailwind`text-white`}>{translations[language]?.page35?.translations?.title1 || 'Forgot Password'}</Text>
          </View>
          <View>

          </View>
        </View>
        <View style={tailwind`flex-1 p-4 mt-10`}>
          {!otpSent ? (
            <View>
              <Text style={tailwind`mb-2 text-white`}>{translations[language]?.page31?.translations?.label1 || 'Phone'}</Text>
              <TextInput
                style={[tailwind`border p-2 mb-4 text-white bg-[#041F37] border-[#0E6AAD] rounded-md`, { textAlign: language === 'ar' ? 'right' : 'left' }]}
                placeholder={translations[language]?.page31?.translations?.placeholder1 || "Enter your phone number"}
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                value={mobileNumber}
                onChangeText={setMobileNumber}
              />
              <TouchableOpacity
                style={tailwind`px-4 py-4 rounded-md border-2 border-white`}
                onPress={sendOtp}
              >
                <Text style={tailwind`text-white text-center`}>{translations[language]?.page35?.translations?.button1 || 'Send OTP'}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <Text style={tailwind`mb-2 text-white`}>Enter OTP</Text>
              <TextInput
                style={[tailwind`border p-2 mb-4 text-white bg-[#041F37] border-[#0E6AAD] rounded-md`, { textAlign: language === 'ar' ? 'right' : 'left' }]}
                placeholder="4-digit OTP"
                placeholderTextColor="#999"
                keyboardType="numeric"
                value={otp}
                onChangeText={setOtp}
                maxLength={4}
              />
              {resendTimer > 0 ? (
                <Text style={tailwind`text-right mb-4 text-white`}>Resend OTP in {resendTimer} seconds</Text>
              ) : (
                <TouchableOpacity onPress={sendOtp}>
                  <Text style={tailwind`text-white text-right mb-4`}>Resend OTP</Text>
                </TouchableOpacity>
              )}
              <Text style={tailwind`mb-2 text-white mt-10`}>Enter New Password</Text>
              <View style={tailwind`flex-row items-center bg-[#041F37] border-2 border-[#0E6AAD] rounded-md px-4 py-3`}>
                <TextInput
                  style={[tailwind`flex-1 text-white`, { textAlign: language === 'ar' ? 'right' : 'left' }]}
                  placeholder="Password"
                  placeholderTextColor="#999"
                  secureTextEntry={!passwordVisible}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)}>
                  <Feather
                    name={passwordVisible ? 'eye' : 'eye-off'}
                    size={24}
                    color="#6B7D8E"
                    style={tailwind`ml-2`}
                  />
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={tailwind`px-4 py-4 rounded-md border-2 border-white mt-5`}
                onPress={resetPassword}
              >
                <Text style={tailwind`text-white text-center`}>Update Password</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </LinearGradient>
    </SafeAreaView>

  );
};

export default ForgotPasswordScreen;

const styles = StyleSheet.create({})
