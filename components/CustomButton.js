import React from "react";
import { Text, ActivityIndicator, TouchableOpacity } from "react-native";
import Theme from "../utils/Theme";
import tw from "../utils/Tw";

const CustomButton = ({ title, buttonStyle, handleSubmit, loader, isDisabled }) => {

  return (
    <TouchableOpacity
      style={[tailwindStyles.button, buttonStyle]}
      onPress={handleSubmit}
      disabled={isDisabled}
    >
      {loader ? (
        <ActivityIndicator size="large" color={Theme.COLORS.WHITE} />
      ) : (
        <Text style={[tailwindStyles.title]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const tailwindStyles = {
  button: tw`h-50px rounded-15px justify-center items-center border border-blue_scale_2`,
  title: tw`text-16px text-center text-white font-oswald_medium font-medium`,
};

export default CustomButton;
