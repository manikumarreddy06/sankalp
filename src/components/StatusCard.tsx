import React, { useState, forwardRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  ActivityIndicator,
} from 'react-native';
import ViewShot from 'react-native-view-shot';
import { CardState } from '../types/index';

type StatusCardProps = {
  card: CardState;
};

const StatusCard = forwardRef<ViewShot, StatusCardProps>(({ card }, ref) => {
  const [imageLoading, setImageLoading] = useState(true);

  return (
    <ViewShot
      ref={ref}
      options={{ format: 'jpg', quality: 0.95 }}
      style={styles.viewShot}
    >
      <ImageBackground
        source={{ uri: card.image.url }}
        style={styles.imageBackground}
        resizeMode="cover"
        onLoadStart={() => setImageLoading(true)}
        onLoad={() => {
          console.log('✓ Image loaded successfully');
          setImageLoading(false);
        }}
        onError={(e) => {
          console.log('✗ Image error:', e.nativeEvent.error);
          setImageLoading(false);
        }}
      >
        {imageLoading && (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#FFD700" />
          </View>
        )}

        <View style={styles.overlay} />

        <View style={styles.contentContainer}>
          <Text style={styles.quoteText}>{card.quote.text}</Text>
          <Text style={styles.godName}>- {card.image.godName} 🙏</Text>
        </View>

        <Text style={styles.branding}>Panchang Daily ✨</Text>

      </ImageBackground>
    </ViewShot>
  );
});

export default StatusCard;

const styles = StyleSheet.create({
  viewShot: {
    width: '100%',
    aspectRatio: 0.75,
    borderRadius: 18,
    overflow: 'hidden',
  },
  imageBackground: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  loaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.42)',
  },
  contentContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
    marginTop: 80,
    zIndex: 1,
  },
  quoteText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 36,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  godName: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    marginTop: 12,
    textAlign: 'center',
  },
  branding: {
    position: 'absolute',
    bottom: 14,
    width: '100%',
    textAlign: 'center',
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
  },
});