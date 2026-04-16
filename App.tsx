import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  ActivityIndicator,
  Dimensions,
  Image,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { initAds } from './src/services/ads';
import useInterstitialAd from './src/hooks/useInterstitialAd';

const CONTENT_URL = 'https://manikumarreddy06.github.io/telugu-bhakti-assets/content.json';
const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 20;

type GodImage = {
  id: string;
  url: string;
  godName: string;
  thumbUrl?: string;
};

type Quote = {
  id: string;
  text: string;
  godName: string;
};

type ContentData = {
  images: GodImage[];
  quotes: Quote[];
};

function pickCard(data: ContentData, excludeIds: string[]) {
  const day = new Date().getDay();
  const dayGodMap: Record<number, string> = {
    0: 'Krishna',
    1: 'Shiva',
    2: 'Murugan',
    3: 'Venkateshwara',
    4: 'Venkateshwara',
    5: 'Lakshmi',
    6: 'Hanuman',
  };
  const todayGod = dayGodMap[day] ?? 'Krishna';

  const allAvailable = data.images.filter(
    img => !excludeIds.includes(img.id)
  );
  const pool = allAvailable.length > 0 ? allAvailable : data.images;

  const todayImages = pool.filter(img => img.godName === todayGod);
  const otherImages = pool.filter(img => img.godName !== todayGod);

  let image: GodImage;
  if (todayImages.length > 0 && otherImages.length > 0) {
    image = Math.random() < 0.6
      ? todayImages[Math.floor(Math.random() * todayImages.length)]
      : otherImages[Math.floor(Math.random() * otherImages.length)];
  } else if (todayImages.length > 0) {
    image = todayImages[Math.floor(Math.random() * todayImages.length)];
  } else {
    image = pool[Math.floor(Math.random() * pool.length)];
  }

  const matchingQuotes = data.quotes.filter(q => q.godName === image.godName);

  if (matchingQuotes.length === 0) {
    const imagesWithQuotes = pool.filter(img =>
      data.quotes.some(q => q.godName === img.godName)
    );
    if (imagesWithQuotes.length > 0) {
      image = imagesWithQuotes[Math.floor(Math.random() * imagesWithQuotes.length)];
      const newMatching = data.quotes.filter(q => q.godName === image.godName);
      const quote = newMatching[Math.floor(Math.random() * newMatching.length)];
      return { image, quote };
    }
  }

  const quote = matchingQuotes.length > 0
    ? matchingQuotes[Math.floor(Math.random() * matchingQuotes.length)]
    : data.quotes[0];

  return { image, quote };
}

export default function App() {
  const [data, setData] = useState<ContentData | null>(null);
  const [currentImage, setCurrentImage] = useState<GodImage | null>(null);
  const [currentQuote, setCurrentQuote] = useState<Quote | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const shownIds = useRef<string[]>([]);
  const viewShotRef = useRef<View>(null!);
  const { showAdThenExecute } = useInterstitialAd();

  useEffect(() => {
    initAds();
    fetch(CONTENT_URL)
      .then(r => r.json())
      .then((d: ContentData) => {
        setData(d);
        const card = pickCard(d, []);
        setCurrentImage(card.image);
        setCurrentQuote(card.quote);
        shownIds.current = [card.image.id];
      })
      .catch((e) => Alert.alert('Error', String(e)));
  }, []);

  const generateNewCard = useCallback(() => {
    if (!data) return;
    const card = pickCard(data, shownIds.current);
    setCurrentImage(card.image);
    setCurrentQuote(card.quote);
    shownIds.current = [...shownIds.current.slice(-5), card.image.id];
  }, [data]);

  async function handleShare() {
    if (isSharing || !currentImage) return;
    showAdThenExecute(async () => {
      setIsSharing(true);
      try {
        await new Promise(r => setTimeout(r, 500));
        const uri = await captureRef(viewShotRef.current!, {
          format: 'png',
          quality: 1,
          result: 'tmpfile',
        });
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(uri);
        }
      } catch(e) {
        Alert.alert('Share Error', String(e));
      } finally {
        setIsSharing(false);
      }
    });
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

        <View style={styles.header}>
          <Text style={styles.title}>Sankalp</Text>
        </View>

        <View style={styles.cardArea}>
          <View
            ref={viewShotRef}
            collapsable={false}
            renderToHardwareTextureAndroid={true}
            style={styles.card}
          >
            {currentImage ? (
              <>
                <Image
                  key={currentImage.url}
                  source={{ uri: currentImage.url }}
                  style={StyleSheet.absoluteFillObject}
                  resizeMode="cover"
                />
                <View style={styles.overlay}>
                  {currentQuote && (
                    <>
                      <Text style={styles.quoteText}>
                        {currentQuote.text}
                      </Text>
                      <Text style={styles.godName}>
                        — {currentImage.godName} —
                      </Text>
                    </>
                  )}
                </View>
              </>
            ) : (
              <ActivityIndicator size="large" color="#FFD700" />
            )}
          </View>
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={styles.newCardButton}
            onPress={generateNewCard}
            disabled={!data}
          >
            <Text style={styles.newCardText}>🔄 కొత్త కార్డ్</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.shareButton,
              isSharing && styles.shareButtonDisabled,
            ]}
            onPress={handleShare}
            disabled={isSharing || !currentImage}
          >
            {isSharing
              ? <ActivityIndicator size="small" color="#000" />
              : <Text style={styles.shareText}>📤 షేర్ చేయండి</Text>
            }
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  header: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  title: { color: '#FFD700', fontSize: 24, fontWeight: '600' },
  cardArea: { flex: 1, justifyContent: 'center', paddingHorizontal: 10 },
  card: {
    width: CARD_WIDTH,
    aspectRatio: 0.75,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.38)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: 25,
  },
  quoteText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 32,
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  godName: {
    color: 'rgba(255,215,0,0.9)',
    fontSize: 15,
    marginTop: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  buttons: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    paddingTop: 12,
    gap: 12,
  },
  newCardButton: {
    height: 52,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  newCardText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
  shareButton: {
    height: 52,
    backgroundColor: '#FFD700',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareButtonDisabled: { backgroundColor: 'rgba(255,215,0,0.5)' },
  shareText: { color: '#000000', fontSize: 17, fontWeight: '700' },
});