import { LinearGradient } from "expo-linear-gradient";
import React, { useContext, useEffect, useRef, useState } from "react";
import tailwind from "twrnc";
import {
  View,
  StyleSheet,
  Text,
  Alert,
  Pressable,
  FlatList,
  useWindowDimensions,
  Image,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL, IMAGE_BASE_URL } from "../env.json";
import { MainButton, MyHeader } from "../components/Button";
import { useNavigation } from "@react-navigation/native";
import { LanguageContext } from "../context/LanguageContext";
import { RoleContext } from "../context/RoleContext";

const SignupGoals = () => {
  const inputs = useRef([]);
  const [myGoals, setMyGoals] = useState([]);
  const [pickedGoals, setpickedGoals] = useState([]);
  const [error, seterror] = useState("");
  const { width } = useWindowDimensions();
  const [loading, setLoading] = useState(false);
  const [loader, setLoader] = useState(false);
  const { language, translations } = useContext(LanguageContext);

  const { role } = useContext(RoleContext);

  const nav = useNavigation();

  const getGoals = async () => {
    setLoader(true);
    try {
      const response = await fetch(`${API_BASE_URL}customer/goals`);

      const data = await response.json();
      if (response.ok) {
        setLoader(false);
        // title_ar , title

        setMyGoals(data.data);
      }
    } catch (error) {
      console.log("error :", error);
    }
  };

  useEffect(() => {
    getGoals();
  }, []);

  useEffect(() => {
    if (pickedGoals.length > 0) seterror("");
  }, [pickedGoals]);

  const ss = (width - 70) / 3;
  const hieght = (width - 72) / 3;

  const handleChooseGoals = (id) => {
    const exist = pickedGoals.indexOf(id);

    if (exist == -1) {
      setpickedGoals([...pickedGoals, id]);
    } else {
      const filter = [...pickedGoals].filter((item) => item !== id);
      setpickedGoals([...filter]);
    }
  };

  const submitGoals = async () => {
    const fields = {
      goals: pickedGoals,
    };
    const token = await AsyncStorage.getItem("token");

    if (pickedGoals.length == 0) {
      return seterror("please select atleast two goals");
    }
    setLoading(true);
    try {
      const endpoint =
        role === "teacher"
          ? "teacher/register-teacher-3"
          : "service-provider/register-trainer-3";
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(fields),
      });

      const data = await response.json();

      if (data.status == "ok") {
        Alert.alert(
          translations[language]?.page62?.translations?.success ?? " suucess  ",
          translations[language]?.page62?.translations?.success_title ??
            " suucess  ",
          [
            {
              text:
                translations[language]?.page31?.translations?.alert1 || "Ok",
              onPress: async () => {
                await AsyncStorage.removeItem("register_step");
                await AsyncStorage.removeItem("token");
                nav.replace("LoginScreen");
              },
            },
          ],
        );
      }

      setLoading(false);
    } catch (error) {
      console.log("error goal ; ", error);
      // await AsyncStorage.removeItem('register_step');
    }
  };

  const renderItem = ({ item }) => {
    return (
      <Pressable
        style={[
          tailwind`w-27 p-5 bg-red my-2 rounded-10px flex-col gap-3 items-center`,
          {
            width: ss,
            backgroundColor: pickedGoals.includes(item.id)
              ? "#007BFF"
              : "transparent",
            borderColor: "#007BFF",
            borderWidth: 1,
          },
        ]}
        // style={{width:ss,backgroundColor:'white'}}
        onPress={() => handleChooseGoals(item.id)}
      >
        <Image
          source={{ uri: `${IMAGE_BASE_URL}/${item.image}` }}
          style={{ width: "100%", height: hieght - 5 }}
        />
        <Text style={styles.subtitle}>
          {language == "en" ? item.title : item.title_ar}
        </Text>
      </Pressable>
    );
  };

  return (
    <LinearGradient
      colors={["#114567", "#001A3D"]}
      style={[tailwind`h-full`, styles.gradient]}
    >
      <View style={styles.container}>
        <MyHeader
          txt={
            translations[language]?.page62?.translations?.title4 ?? "My Goals"
          }
        />
        {loader ? <ActivityIndicator color={"white"} size={"large"} /> : ""}
        <Text style={styles.subtitle}>
          {translations[language]?.page62?.translations?.subtitle4 ??
            "My Goals"}
        </Text>

        <FlatList
          data={myGoals}
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
          numColumns={3}
          keyExtractor={(item, index) => index}
          columnWrapperStyle={{ justifyContent: "space-between" }}
        />

        {error && <Text style={styles.err}> {error}</Text>}
      </View>
      <MainButton
        txt={
          translations[language]?.page62?.translations?.submit_g ?? "Sumit Goal"
        }
        loading={loading}
        onPress={submitGoals}
      />
    </LinearGradient>
  );
};

export default SignupGoals;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    marginTop: 25,
    // justifyContent: "center",
  },

  subtitle: {
    fontSize: 12,
    color: "#ffffff",

    marginBottom: 0,
    // textAlign: "center",
  },
  err: {
    color: "red",
    marginBottom: 10,
  },
  imagePreview: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    marginBottom: 20,
  },
  imagePlaceholder: {
    width: "100%",
    height: 220,
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  optionButton: {
    flex: 1,
    backgroundColor: "#eee",
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: "center",
  },
  optionText: {
    fontSize: 14,
    color: "#333",
  },
  submitButton: {
    backgroundColor: "#007BFF",
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  submitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
