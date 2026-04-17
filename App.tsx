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
import * as MediaLibrary from 'expo-media-library';
import { initAds } from './src/services/ads';
import useInterstitialAd from './src/hooks/useInterstitialAd';
import useUserPhoto from './src/hooks/useUserPhoto';

const CONTENT_URL = 'https://manikumarreddy06.github.io/telugu-bhakti-assets/content.json';
const { width } = Dimensions.get('window');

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
  const allAvailable = data.images.filter(img => !excludeIds.includes(img.id));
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
  const [isSaving, setIsSaving] = useState(false);
  const shownIds = useRef<string[]>([]);
  const viewShotRef = useRef<View>(null);
  const { showAdThenExecute } = useInterstitialAd();
  const { photoUri, pickPhoto } = useUserPhoto();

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
      .catch(() => { });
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
        await new Promise(r => setTimeout(r, 400));
        const uri = await captureRef(viewShotRef, {
          format: 'png',
          quality: 1,
          result: 'tmpfile',
        });
        await Sharing.shareAsync(uri);
      } catch (e) {
        Alert.alert('Error', String(e));
      } finally {
        setIsSharing(false);
      }
    });
  }

  async function handleDownload() {
    if (isSaving || !currentImage) return;
    setIsSaving(true);
    try {
      const permission = await MediaLibrary.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('అనుమతి అవసరం', 'గ్యాలరీ అనుమతి కావాలి');
        return;
      }
      await new Promise(r => setTimeout(r, 400));
      const uri = await captureRef(viewShotRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert('✅', 'చిత్రం గ్యాలరీలో సేవ్ అయింది');
    } catch (e) {
      Alert.alert('Error', String(e));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />

        {/* App Header */}
        <View style={styles.header}>
          <Text style={styles.headerText}>Sankalp</Text>
        </View>

        {/* Card area — fills all space */}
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

                {/* Quote text */}
                <View style={styles.bottomContent}>
                  <Text style={styles.quoteText}>
                    {currentQuote?.text}
                  </Text>
                  <Text style={styles.godName}>
                    — {currentImage.godName} —
                  </Text>
                  <Text style={styles.watermark}>✦ Sankalp</Text>
                </View>

                {/* User photo — absolute bottom left */}
                <TouchableOpacity
                  onPress={pickPhoto}
                  style={styles.photoCircle}
                >
                  {photoUri ? (
                    <Image
                      key={photoUri}
                      source={{ uri: photoUri }}
                      style={styles.photoImage}
                    />
                  ) : (
                    <Text style={styles.plusText}>+</Text>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <ActivityIndicator size="large" color="#FFD700" />
            )}
          </View>
        </View>

        {/* Bottom bar — Share | New Card | Download */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={[styles.sideButton, isSharing && styles.buttonDisabled]}
            onPress={handleShare}
            disabled={isSharing || !currentImage}
          >
            {isSharing
              ? <ActivityIndicator size="small" color="#FFD700" />
              : <Text style={styles.sideButtonText}>షేర్</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.centerButton, !data && styles.buttonDisabled]}
            onPress={generateNewCard}
            disabled={!data}
          >
            <Text style={styles.centerButtonText}>✦ కొత్త కార్డ్</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sideButton, isSaving && styles.buttonDisabled]}
            onPress={handleDownload}
            disabled={isSaving || !currentImage}
          >
            {isSaving
              ? <ActivityIndicator size="small" color="#FFD700" />
              : <Text style={styles.sideButtonText}>సేవ్</Text>
            }
          </TouchableOpacity>
        </View>

      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  headerText: {
    color: '#FFD700',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  cardArea: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 20,
    paddingBottom: 20,
  },
  card: {
    flex: 1,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomContent: {
    position: 'absolute',
    bottom: 86,
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  quoteText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  godName: {
    color: '#FFD700',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    marginBottom: 6,
  },
  watermark: {
    color: 'rgba(255,215,0,0.35)',
    fontSize: 9,
    textAlign: 'center',
    letterSpacing: 2,
  },
  photoCircle: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderWidth: 2,
    borderColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  photoImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  plusText: {
    color: '#FFD700',
    fontSize: 24,
    fontWeight: '300',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 24,
    paddingTop: 4,
    gap: 10,
  },
  sideButton: {
    width: 64,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sideButtonText: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: '700',
  },
  centerButton: {
    flex: 1,
    height: 52,
    backgroundColor: '#FFD700',
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerButtonText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '800',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});