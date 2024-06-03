import { View, Text, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons'; // Import Feather icons
import tw from 'twrnc';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';

const Nav = () => {
  const navigation = useNavigation();

  return (
    <View style={[tw`absolute bottom-0 w-full border-t border-black flex-row justify-around items-center py-3`, {
      backgroundColor: '#001A3D'
    }]}>
      <TouchableOpacity style={tw`items-center`} onPress={() => navigation.navigate('HomeScreen')}>
        <Feather name="home" size={24} color="white" />
        <Text style={tw`text-sm mt-1 text-white`}>Home</Text>
      </TouchableOpacity>
      <TouchableOpacity style={tw`items-center`} onPress={() => navigation.navigate('BookingScreen')}>
        <Feather name="calendar" size={24} color="white" />
        <Text style={tw`text-sm mt-1 text-white`}>Booking</Text>
      </TouchableOpacity>
      <TouchableOpacity style={tw`items-center`} onPress={() => navigation.navigate('ProfileScreen')}>
        <Feather name="user" size={24} color="white" />
        <Text style={tw`text-sm mt-1 text-white`}>Account</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Nav;