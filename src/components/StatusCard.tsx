import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { CardState } from '../types/index';
import { localImages } from '../data/localImages';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 20;

type StatusCardProps = {
  card: CardState;
};

const StatusCard = React.forwardRef<View, StatusCardProps>(({ card }, ref) => {
  return (
    <View ref={ref} style={styles.container}>
      <View style={styles.cardFrame}>
        <Image
          source={
            card.image.url && card.image.url.length > 0
              ? { uri: card.image.url }
              : localImages[card.image.id] ?? localImages['krishna_tiny']
          }
          placeholder={
            card.image.thumbUrl
              ? { uri: card.image.thumbUrl }
              : localImages[card.image.id] ?? localImages['krishna_tiny']
          }
          contentFit="cover"
          transition={400}
          cachePolicy="disk"
          style={styles.image}
        />
        <View style={styles.overlay}>
          <Text style={styles.quoteText}>{card.quote.text}</Text>
          <Text style={styles.godName}>— {card.image.godName} —</Text>
        </View>
      </View>
    </View>
  );
});

StatusCard.displayName = 'StatusCard';

export default StatusCard;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  cardFrame: {
    width: CARD_WIDTH,
    aspectRatio: 0.75,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: 25,
  },
  quoteText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 34,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  godName: {
    color: 'rgba(255, 215, 0, 0.9)',
    fontSize: 16,
    marginTop: 20,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
});
