import React, { useContext, useEffect } from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";
import { LanguageContext } from "../context/LanguageContext";
import tailwind from "twrnc";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const LanguageSelection = () => {
  const { toggleLanguage, language, translations } =
    useContext(LanguageContext);
  const navigation = useNavigation();
  useEffect(() => {
    const checkLanguage = async () => {
      const storedToken = await AsyncStorage.getItem("token");
      const storedLanguage = await AsyncStorage.getItem("language");
      if (storedToken && storedLanguage) {
        navigation.navigate("HomeScreen");
      } else if (storedToken == null && storedLanguage) {
        navigation.navigate("LoginScreen");
      }
    };

    checkLanguage();
  }, []);

  return (
    <LinearGradient colors={["#114567", "#001A3D"]} style={[tailwind`h-full`]}>
      <View style={tailwind`flex-1 justify-center items-center`}>
        <Text style={tailwind`text-center m-10 text-white text-xl font-bold`}>
          {translations[language]?.page30?.translations?.title1 ||
            "Choose your language"}
        </Text>
        <View style={tailwind`flex-row`}>
          <TouchableOpacity
            onPress={() => toggleLanguage(false)}
            style={tailwind`mx-4 border rounded-md border-[#356996] p-5`}
          >
            <Image
              source={require("../assets/icons/en.png")}
              style={[tailwind`mb-2 w-10 h-10`]}
            />
            <Text style={tailwind`text-center mt-2 text-white`}>
              {translations[language]?.page30?.translations?.label1 || "EN"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => toggleLanguage(true)}
            style={tailwind`mx-4 border rounded-md border-[#356996] p-5`}
          >
            <Image
              source={require("../assets/icons/ar.png")}
              style={[tailwind`mb-2 w-10 h-10`]}
            />
            <Text style={tailwind`text-center mt-2 text-white`}>
              {translations[language]?.page30?.translations?.label2 || "AR"}
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate("LoginScreen")}
          style={tailwind`px-4 py-4 rounded-md border-2 border-white m-10`}
        >
          <Text style={tailwind`text-white`}>
            {translations[language]?.page30?.translations?.button1 || "Proceed"}
          </Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

export default LanguageSelection;

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "88%",
    alignItems: "center",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 40,
    letterSpacing: 0.5,
  },
  cardContainer: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between",
    width: "100%",
  },
  langCard: {
    flex: 1,
    marginHorizontal: 8,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#00BFFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  cardGradient: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 28,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  flagIcon: {
    width: 50,
    height: 50,
    marginBottom: 12,
  },
  langLabel: {
    color: "#E3F2FD",
    fontSize: 16,
    fontWeight: "600",
  },
  proceedWrapper: {
    width: "60%",
    marginTop: 60,
    borderRadius: 25,
    overflow: "hidden",
    elevation: 6,
    shadowColor: "#00BFFF",
  },
  proceedButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 25,
  },
  proceedText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
});
