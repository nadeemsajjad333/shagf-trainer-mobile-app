import React, { useContext } from 'react'
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import tailwind, { style } from 'twrnc';
import { LanguageContext } from '../context/LanguageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

export const MainButton = (props) => {
      const { language, translations } = useContext(LanguageContext);

     const {onPress,txt,loading,full} = props;

     
  return (
    
    <TouchableOpacity
    activeOpacity={0.5}
    style={tailwind`py-4 rounded-md border-2 border-white ${full ? 'm-0' : 'm-5' }  mt-1`}
    onPress={onPress}
  >
    {loading ? (
      <ActivityIndicator size="small" color="white" /> 
    ) : (
      <Text style={tailwind`text-white text-center`}>{txt}</Text>
    )}
  </TouchableOpacity>
  )
}



export const MainButton2 = (props) => {
    const { language, translations } = useContext(LanguageContext);

   const {onPress,txt,loading,type} = props;

   
return (
  
  <TouchableOpacity
  style={tailwind` py-3.5 px-2 w-40 rounded-md border-2 border-white  mt-1`}
  onPress={onPress}
>
  {loading ? (
    <ActivityIndicator size="small" color="white" /> 
  ) : (
    <Text style={tailwind`text-white text-center`}>{txt}</Text>
  )}
</TouchableOpacity>
)
}



export const MyHeader = (props) => {
const nav = useNavigation();

 const {onPress,txt,back} = props;


 const handleNav = ()=> { 
  
  if(back){
    nav.goBack();
  }else{

  Alert.alert('Logout','are u sure you want to logout',
    [{ text:'cancel'},{ text:'yes', onPress:async()=> {
      await AsyncStorage.removeItem('register_step');
      await AsyncStorage.removeItem('token');
      nav.replace('LoginScreen');
    }}]
  )

}
}
 
return (
<View style={tailwind`flex-row items-center gap-15 mb-6`}>
  <Pressable 
        style={[
          styles.container]} 
          onPress={handleNav}
        >
        <Image source={require('../assets/images/back_arrow.png')} 
        style={[tailwind`w-10px h-17px` ]} />
      </Pressable>
      <Text style={styles.title}>{txt}</Text>
</View>
)
}

const styles= StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: "500",
    color: "#ffffffff",
    textAlign: "center",
  },
  container:{
    width:40,height:40,backgroundColor:'#001A3D',
    padding:5,justifyContent:'center',alignItems:'center',
     borderRadius:30
  }
})