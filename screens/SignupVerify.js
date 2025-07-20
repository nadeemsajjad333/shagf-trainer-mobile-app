import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import tailwind from "twrnc";
import {
  View,
  TextInput,
  StyleSheet,
  Text,
  Alert,
  Image,
  SafeAreaView,
  Pressable,
  Keyboard,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { API_BASE_URL } from "../env.json";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MainButton, MyHeader } from "../components/Button";

const SignupVerify = ({route}) => {
    const {details}= route.params
    
  const [focusedInput, setfocusedInput] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);


  const OTP_DURATION = 59; // seconds
  const [otp, setOtp] = useState(["", "", "", ""]);
const [showTimer, setShowTimer] = useState(true);
const [remainingTime, setRemainingTime] = useState(OTP_DURATION);

const inputs = useRef([]);
const nav = useNavigation();
let intervalRef = useRef(null);

 

  const handleChange = (text, index) => {
    if (text.length > 1) {
      text = text.slice(-1); // only keep last character
    }

    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Auto move to next input
    if (text && index < 3) {
      inputs.current[index + 1]?.focus();
    }
  };

useEffect(()=>{
  
if(otp.every((val)=> val.length ==1 )) {
  Keyboard.dismiss();
}
},[otp])

useEffect(() => {
  if (showTimer) {
    intervalRef.current = setInterval(() => {
      setRemainingTime((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setShowTimer(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  return () => clearInterval(intervalRef.current);
}, [showTimer]);


const resendOtp = async() => {
  
   try {
        const response = await fetch(`${API_BASE_URL}service-provider/register-trainer-resend `, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ mobileno: details.mobile, country_code_id:details.code}),
        });
        const data = await response.json();
        console.log("resent : ", data);
        
        if (!response.ok) {
          console.error('Failed to update token on server:', response.status);
        }
      } catch (error) {
        console.error('Failed to update the token on the server:', error);
      }
}

  const pressTime = ()=>{
    
    if(remainingTime <2 ){
       setRemainingTime(OTP_DURATION);
      setShowTimer(true);
      resendOtp();

    } else{
    console.log('lgged222 ');
    }
  }


  const VerifyOtp = async () => {
   
    const code = otp.join("");
    if (code.length === 4) {
        const fields = {
            otp_sms: code,
            country_code_id: details.code,
            mobileno: details.mobile,
          };
          
    try {
    setLoading(true);
    const endpoint = details.type=='login'? 'verify-otp':'register-trainer-1'
      const response = await fetch(
        `${API_BASE_URL}service-provider/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(fields),
        }
      );

      const data = await response.json();
      setLoading(false);
      const { token, data: userData } = data;

      if(data.status == "notok"){
        return Alert.alert('Invalid',data.message);
      }
      if(data.status=="ok"){
        if(details.type=='login'){
          
          await AsyncStorage.multiSet([
            ["token", token],
            ["name", userData.service_provider_profile.name],
            ["photo", userData?.service_provider_profile.photo ?? ""],
            ["code", JSON.stringify(userData.id)],
            ["nameAr", userData.service_provider_profile.name_ar],
          ]);
          
          nav.replace("HomeScreen");

        } else if(details.type=='signup'){
          
          await AsyncStorage.setItem('register_step', data.data?.registration_step?.toString())
          await AsyncStorage.setItem('token', data?.token);
        nav.replace('SignupDocuments')

        }
       
        // await AsyncStorage.setItem('token', token)
      }

    } catch (error) {
      console.log("error otp ; ", error);
      setLoading(false);

    }
}
};

  useEffect(() => {
    const showkeyboard = Keyboard.addListener('keyboardDidShow',()=>{
      setKeyboardVisible(true);
    })

    const hidekeyboard = Keyboard.addListener('keyboardDidHide',()=>{
      setKeyboardVisible(false);
    })

  return ()=>{
    showkeyboard.remove();
    hidekeyboard.remove();
  }

},[])
 

  return (
    <LinearGradient
      colors={["#114567", "#001A3D"]}
      style={[tailwind`flex-1`, styles.gradient]}
    >
      <SafeAreaView style={tailwind`flex-1 mt-3`}  edges={['left', 'right', 'bottom', 'top']}>

       
      <View style={styles.container}>
        <MyHeader back txt = 'Verify Otp'/>
        <View style={styles.imgContainer}>

        <Image source={require('../assets/icons/need_help_banner.png')} 
        style={styles.imagePreview} />
        </View>
        
        <Text style={styles.title}>Verification Code</Text>
        <View style={styles.inputContainer}>
          {otp.map((value, index) => (
            <TextInput
              key={index}
              style={[styles.input, {borderColor: focusedInput == index? '#0E6AAD' : '#999'}]}
              keyboardType="number-pad"
              maxLength={1}
              value={value}
              onFocus={() => setfocusedInput(index)}
              onChangeText={(text) => handleChange(text, index)}
              ref={(ref) => (inputs.current[index] = ref)}
              returnKeyType="next"
            />
          ))}
        </View>
        <Pressable onPress={pressTime}>

        <Text style={tailwind`text-white text-left mb-5 mt--4 '}`}>
                   Didn't Receive OTP? request again {remainingTime}
                  </Text>
        </Pressable>

      </View>
      
      
      </SafeAreaView>
      {
        !isKeyboardVisible && 
        <MainButton loading={loading} txt={'Verify'} 
        onPress={VerifyOtp}     
        //  onPress={()=>nav.navigate('SignupDocuments')}
         />
      }
     
    </LinearGradient>
  );
};

export default SignupVerify;

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    paddingHorizontal:20,
    marginTop:40,
  },
  title: {
    fontSize: 16,
    marginBottom: 20,
    fontWeight:'500',
    color: "#ffffff",
  },
  imgContainer:{
    justifyContent:'center',display:'flex',alignItems:'center',
    // borderWidth:2,
    height:150,
    borderRadius:15,
    marginTop:20,
    marginBottom:100  
    

  },
  imagePreview: {
    width: '80%',
    height: '100%',
    marginTop:50,
    
    // marginBottom: 190,
  },
  inputContainer: {
    flexDirection: "row",
    marginBottom: 30,
    gap: 15,
    // justifyContent:'center',
    color: "#ffffff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 8,
    padding: 8,
    fontSize: 18,
    width: 60,
    color: "#ffffff",
    textAlign: "center",
  },
});
