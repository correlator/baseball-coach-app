import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import * as Haptics from 'expo-haptics';

interface Props {
  title: string;
  onPress: () => void;
  color?: string;
  textColor?: string;
  style?: ViewStyle;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export default function BigButton({
  title,
  onPress,
  color = '#2196F3',
  textColor = '#fff',
  style,
  disabled = false,
  size = 'large',
}: Props) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  const sizeStyles: Record<string, ViewStyle & { fontSize?: number }> = {
    small: { paddingVertical: 8, paddingHorizontal: 12, minHeight: 40 },
    medium: { paddingVertical: 12, paddingHorizontal: 16, minHeight: 52 },
    large: { paddingVertical: 16, paddingHorizontal: 20, minHeight: 64 },
  };

  const fontSizes: Record<string, number> = {
    small: 14,
    medium: 17,
    large: 20,
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.7}
      style={[
        styles.button,
        { backgroundColor: disabled ? '#999' : color },
        sizeStyles[size],
        style,
      ]}
    >
      <Text style={[styles.text, { color: textColor, fontSize: fontSizes[size] }]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  text: {
    fontWeight: '700',
    textAlign: 'center',
  },
});
