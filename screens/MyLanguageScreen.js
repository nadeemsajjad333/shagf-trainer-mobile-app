import React, { useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Animated,
} from "react-native";
import { LanguageContext } from "../context/LanguageContext";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import tailwind from "twrnc";
import Nav from "../components/Nav";

const MyLanguageScreen = () => {
  const { toggleLanguage, language, translations } =
    useContext(LanguageContext);
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#114567", "#001A3D"]} style={styles.gradient}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.navigate("ProfileScreen")}
            style={styles.backButton}
          >
            <Feather
              name={language === "ar" ? "arrow-right" : "arrow-left"}
              size={22}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            {translations[language]?.page30?.translations?.title1 ||
              "Choose your language"}
          </Text>

          <View style={{ width: 30 }} />
        </View>

        {/* Language Options */}
        <View style={styles.languageContainer}>
          <LinearGradient
            colors={["#0E3158", "#001B3A"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardContainer}
          >
            <Text style={styles.sectionTitle}>
              🌐{" "}
              {translations[language]?.page33?.translations?.subtitle ||
                "Select App Language"}
            </Text>

            <View style={styles.optionRow}>
              {/* English */}
              <TouchableOpacity
                onPress={() => toggleLanguage(false)}
                activeOpacity={0.6}
                style={[
                  styles.langButton,
                  language === "en" && styles.activeLang,
                ]}
              >
                <LinearGradient
                  colors={
                    language === "en"
                      ? ["#00BFFF", "#0073A8"]
                      : ["#0B294A", "#0B294A"]
                  }
                  style={styles.langInner}
                >
                  <Image
                    source={require("../assets/icons/en.png")}
                    style={styles.flagIcon}
                  />
                  <Text style={styles.langText}>English</Text>
                </LinearGradient>
              </TouchableOpacity>

              {/* Arabic */}
              <TouchableOpacity
                onPress={() => toggleLanguage(true)}
                activeOpacity={0.6}
                style={[
                  styles.langButton,
                  language === "ar" && styles.activeLang,
                ]}
              >
                <LinearGradient
                  colors={
                    language === "ar"
                      ? ["#00BFFF", "#0073A8"]
                      : ["#0B294A", "#0B294A"]
                  }
                  style={styles.langInner}
                >
                  <Image
                    source={require("../assets/icons/ar.png")}
                    style={styles.flagIcon}
                  />
                  <Text style={styles.langText}>العربية</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </LinearGradient>

      <Nav />
    </View>
  );
};

export default MyLanguageScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#001A3D",
  },
  gradient: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 20,
  },
  backButton: {
    backgroundColor: "#1C496B",
    padding: 8,
    borderRadius: 12,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  languageContainer: {
    marginTop: 40,
    marginHorizontal: 20,
  },
  cardContainer: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#0E6AAD",
    shadowColor: "#00BFFF",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  sectionTitle: {
    color: "#E0F2FF",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 18,
    letterSpacing: 0.3,
  },
  optionRow: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between",
  },
  langButton: {
    flex: 1,
    marginHorizontal: 5,
    borderRadius: 14,

    overflow: "hidden",
    shadowColor: "#00BFFF",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  activeLang: {
    transform: [{ scale: 1.03 }],
    shadowColor: "#00C8FF",
    shadowOpacity: 0.4,
    elevation: 6,
  },
  langInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
  },
  flagIcon: {
    width: 22,
    height: 22,
    marginRight: 8,
  },
  langText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    textTransform: "uppercase",
  },
});
