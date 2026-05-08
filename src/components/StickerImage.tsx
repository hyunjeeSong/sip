import React from 'react';
import { View, Image, StyleSheet, Platform } from 'react-native';
import { COLORS } from '../constants/colors';

interface StickerImageProps {
  uri: string;
  size: number;
  borderWidth?: number;
}

export default function StickerImage({
  uri,
  size,
  borderWidth = 8,
}: StickerImageProps) {
  const innerSize = size - borderWidth * 2;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size * 0.18,
          padding: borderWidth,
        },
      ]}
    >
      <Image
        source={{ uri }}
        style={[
          styles.image,
          { width: innerSize, height: innerSize, borderRadius: innerSize * 0.12 },
        ]}
        resizeMode="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.14,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  image: {
    backgroundColor: COLORS.secondary,
  },
});
