import { View, Text, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons"; // Import Feather icons
import tw from "twrnc";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useContext } from "react";
import { LanguageContext } from "../context/LanguageContext";

const Nav = () => {
  const navigation = useNavigation();
  const { language, translations } = useContext(LanguageContext);

  return (
    <View
      style={[
        tw`absolute bottom-0 w-full border-t border-[#114567] flex-row justify-around items-center py-3`,
        {
          backgroundColor: "#001A3D",
        },
      ]}
    >
      <TouchableOpacity
        style={tw`items-center`}
        onPress={() => navigation.navigate("HomeScreen")}
      >
        <Feather name="home" size={24} color="white" />
        <Text style={tw`text-sm mt-1 text-white`}>
          {translations[language]?.page32?.translations?.nav1 || "Home"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={tw`items-center`}
        onPress={() => navigation.navigate("BookingScreen")}
      >
        <Feather name="calendar" size={24} color="white" />
        <Text style={tw`text-sm mt-1 text-white`}>
          {translations[language]?.page32?.translations?.nav2 || "Booking"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={tw`items-center`}
        onPress={() => navigation.navigate("MyCustomersScreen")}
      >
        <Feather name="users" size={24} color="white" />
        <Text style={tw`text-sm mt-1 text-white`}>
          {translations[language]?.page32?.translations?.nav4 ||
            (language === "ar" ? "عملائي" : "Customers")}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={tw`items-center`}
        onPress={() => navigation.navigate("ProfileScreen")}
      >
        <Feather name="user" size={24} color="white" />
        <Text style={tw`text-sm mt-1 text-white`}>
          {translations[language]?.page32?.translations?.nav3 || "Account"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default Nav;
