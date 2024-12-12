import React from "react";
import {
  I18nManager,
  TextInput,
  View,
} from "react-native";
import Theme from "../utils/Theme";
import tw from "../utils/Tw";

const CustomInput = ({
  placeholder,
  inputStyle,
  inputWrapperStyle,
  textInputProps,
  rightChildren,
  placeholderTextColor,
  notes,
  setNotes
}) => {
  const isRTL = I18nManager.isRTL;

  return (
    <View>
      <View
        style={[
          tailwindStyles.inputWrap,
          inputWrapperStyle,
        ]}
      >
        {/* Input */}
        <TextInput
          style={[tailwindStyles.input, inputStyle]}
          placeholder={placeholder}
          placeholderTextColor={
            placeholderTextColor ?? Theme.COLORS.GRAY_SCALE_1
          }
          value={notes}
          onChangeText={setNotes}
          textAlign={isRTL ? "right" : "left"}
          {...textInputProps}
        />
        {/* Right children component */}
        {rightChildren}
      </View>
    </View>
  );
};

const tailwindStyles = {
  inputWrap: tw`h-50px w-full border border-blue_scale_2 bg-secondary_color rounded-12px px-10px py-5px flex-row items-center relative`,
  input: tw`h-50px w-full rounded-12px font-normal text-16px font-oswald_regular text-white`,
  errorText: tw`text-12px font-oswald_regular font-normal text-red ml-3px`,
};

export default CustomInput;
