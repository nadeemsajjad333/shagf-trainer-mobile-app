import { View, Dimensions, StyleSheet, Image } from "react-native";
import tw from "twrnc";

const screenHeight = Dimensions.get("window").height;

const LoginLogoContainer = () => {
  return (
    <View
      style={[
        tw`flex-1 justify-center items-center`,
        {
          backgroundColor: "#041F37",
          height: screenHeight * 0.4,
          borderBottomLeftRadius: 150,
          borderBottomRightRadius: 150,
        },
      ]}
    >
      <Image source={require("../assets/icon.png")} style={styles.logo} />
    </View>
  );
};

export default LoginLogoContainer;

const styles = StyleSheet.create({
  logo: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
});
