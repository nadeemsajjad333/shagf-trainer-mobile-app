import React from "react";
import { Image, Pressable, View } from "react-native";
import tw from "../utils/Tw";

const Rating = ({ 
  currentRating = 0, 
  setRating, 
  wrapperStyle,
  readonly = false   // New optional prop
}) => {
  // Safety check
  if (!setRating && !readonly) {
    console.warn("Rating component: setRating prop is required unless readonly=true");
  }

  return (
    <View style={[tw`flex-row items-center`, wrapperStyle]}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable
          key={star}
          onPress={() => {
            if (!readonly && typeof setRating === "function") {
              setRating(star);
            }
          }}
          style={star < 5 ? tw`mr-10px` : {}}
          disabled={readonly}
        >
          <Image
            source={
              currentRating >= star
                ? require("../assets/images/star_filled.png")
                : require("../assets/images/star_outline.png")
            }
            style={[
              tw`w-28px h-28px`,
              { tintColor: "#3B82F6" }, // ← Change to your BLUE_SCALE_4 color
            ]}
          />
        </Pressable>
      ))}
    </View>
  );
};

export default Rating;