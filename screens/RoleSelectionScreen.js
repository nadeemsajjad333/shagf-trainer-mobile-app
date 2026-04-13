import React, { useContext, useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import tailwind from "twrnc";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { RoleContext } from "../context/RoleContext";
import { LanguageContext } from "../context/LanguageContext";
import AsyncStorage from "@react-native-async-storage/async-storage";

const RoleSelection = () => {
  const navigation = useNavigation();
  const { setRole } = useContext(RoleContext);
  const { language, translations } = useContext(LanguageContext);

  useEffect(() => {
    const checkLogin = async () => {
      const storedToken = await AsyncStorage.getItem("token");
      const storedLanguage = await AsyncStorage.getItem("language");
      if (storedToken && storedLanguage) {
        navigation.navigate("HomeScreen");
      } else if (storedToken == null && storedLanguage) {
        navigation.navigate("LoginScreen");
      }
    };

    checkLogin();
  });

  const selectRole = async (selected) => {
    setRole(selected);
    await AsyncStorage.removeItem("language");
    await AsyncStorage.setItem("role", selected);
    navigation.navigate("LanguageSelection");
  };

  return (
    <LinearGradient
      colors={["#114567", "#001A3D"]}
      style={tailwind`flex-1 justify-center items-center`}
    >
      <Text style={tailwind`text-white text-3xl font-bold mb-10`}>
        {translations[language]?.page31?.translations?.title3 ||
          "Select Your Role"}
      </Text>

      {/* Trainer Card */}
      <TouchableOpacity
        onPress={() => selectRole("trainer")}
        style={tailwind`w-80 p-6 mb-6 rounded-2xl bg-[#041F37] border border-[#0E6AAD]`}
      >
        <View style={tailwind`items-center`}>
          <Ionicons name="fitness" size={40} color="white" />
          <Text style={tailwind`text-white text-xl font-bold mt-3`}>
            {translations[language]?.page31?.translations?.label3 || "Trainer"}
          </Text>
          <Text style={tailwind`text-gray-400 text-center mt-2`}>
            {translations[language]?.page31?.translations?.desc1 ||
              "Manage workouts and clients"}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Teacher Card */}
      <TouchableOpacity
        onPress={() => selectRole("teacher")}
        style={tailwind`w-80 p-6 rounded-2xl bg-[#041F37] border border-[#0E6AAD]`}
      >
        <View style={tailwind`items-center`}>
          <Ionicons name="school" size={40} color="white" />
          <Text style={tailwind`text-white text-xl font-bold mt-3`}>
            {translations[language]?.page31?.translations?.label4 || "Teacher"}
          </Text>
          <Text style={tailwind`text-gray-400 text-center mt-2`}>
            {translations[language]?.page31?.translations?.desc2 ||
              "Manage classes and students"}
          </Text>
        </View>
      </TouchableOpacity>
    </LinearGradient>
  );
};

export default RoleSelection;
