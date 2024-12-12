import React from 'react';
import { LinearGradient } from 'expo-linear-gradient'; // Import from expo-linear-gradient
import tailwind from 'twrnc';
import Theme from '../utils/Theme';

const GradientWrapper = ({ containerStyle, replaceStyle, children }) => (
  <LinearGradient
    colors={[Theme.COLORS.PRIMARY_COLOR, Theme.COLORS.TERTIARY_COLOR]} // Same as before
    style={replaceStyle ? replaceStyle : [tailwind`flex-1`, containerStyle]} // Tailwind styles
  >
    {children}
  </LinearGradient>
);

export default GradientWrapper;
