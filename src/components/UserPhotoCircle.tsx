import React from 'react';
import { TouchableOpacity, Image, Text, StyleSheet, View } from 'react-native';

type Props = {
  photoUri: string | null;
  onPress: () => void;
  size?: number;
  side?: 'left' | 'right';
};

export default function UserPhotoCircle({
  photoUri,
  onPress,
  size = 52,
  side = 'left',
}: Props) {
  const radius = size / 2;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        styles.wrapper,
        {
          width: size,
          height: size,
          borderRadius: radius,
          bottom: 16,
          left: side === 'left' ? 16 : undefined,
          right: side === 'right' ? 16 : undefined,
        },
      ]}
    >
      {photoUri ? (
        <Image
          source={{ uri: photoUri }}
          style={{ width: size, height: size, borderRadius: radius }}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.placeholder, { width: size, height: size, borderRadius: radius }]}>
          <Text style={styles.plusText}>+</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'rgba(255,215,0,0.8)',
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  placeholder: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusText: {
    color: 'rgba(255,215,0,0.9)',
    fontSize: 24,
    fontWeight: '700',
    includeFontPadding: false,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
});
