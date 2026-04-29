import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Dimensions,
  ScrollView,
  TextInput,
  Alert,
  FlatList,
  Animated,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as ImagePicker from 'expo-image-picker';
import { Feather, MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { initAds } from './src/services/ads';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import useInterstitialAd from './src/hooks/useInterstitialAd';
import { useFonts } from 'expo-font';
import { Ramabhadra_400Regular } from '@expo-google-fonts/ramabhadra';
import { TenaliRamakrishna_400Regular } from '@expo-google-fonts/tenali-ramakrishna';
import { Mandali_400Regular } from '@expo-google-fonts/mandali';
import CreatePostScreen from './src/screens/CreatePostScreen';

const CONTENT_URL = 'https://manikumarreddy06.github.io/telugu-bhakti-assets/content.json';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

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

type Festival = {
  mmdd: string;
  godName: string;
  label: string;
};

type ContentData = {
  images: GodImage[];
  quotes: Quote[];
  festivals?: Festival[];
};

type Template = 'Classic' | 'Minimal' | 'Dark' | 'Modern' | 'Elegant' | 'Vibrant' | 'Monochrome' | 'Aura';

const TEMPLATES: { id: Template }[] = [
  { id: 'Classic' },
  { id: 'Minimal' },
  { id: 'Dark' },
  { id: 'Modern' },
  { id: 'Elegant' },
  { id: 'Vibrant' },
  { id: 'Monochrome' },
  { id: 'Aura' },
];

const TEMPLATE_STYLES: Record<Template, { overlay: string, textColor: string, textShadow?: boolean }> = {
  Classic: { overlay: 'transparent', textColor: '#fff', textShadow: true },
  Minimal: { overlay: 'rgba(0,0,0,0.15)', textColor: '#fff', textShadow: true },
  Dark: { overlay: 'rgba(0,0,0,0.6)', textColor: '#FFD700', textShadow: true },
  Modern: { overlay: 'rgba(0,0,40,0.3)', textColor: '#00FA9A', textShadow: true },
  Elegant: { overlay: 'rgba(40,20,0,0.3)', textColor: '#FFE4B5', textShadow: true },
  Vibrant: { overlay: 'rgba(100,0,50,0.25)', textColor: '#FFDAB9', textShadow: true },
  Monochrome: { overlay: 'rgba(0,0,0,0.4)', textColor: '#E0E0E0', textShadow: true },
  Aura: { overlay: 'rgba(0,50,50,0.3)', textColor: '#E0FFFF', textShadow: true },
};

const CATEGORIES = [
  { id: 'All', icon: 'view-grid-outline' },
  { id: 'Favorites', icon: 'heart-outline' },
  { id: 'Venkateswara', icon: 'flower-outline' },
  { id: 'Krishna', icon: 'feather' },
  { id: 'Shiva', icon: 'star-three-points' },
  { id: 'Rama', icon: 'bow-arrow' },
  { id: 'Hanuman', icon: 'mace' },
  { id: 'Ganesha', icon: 'elephant' },
  { id: 'Lakshmi', icon: 'flower-pollen-outline' },
  { id: 'Durga', icon: 'sword' },
  { id: 'Ayyappa', icon: 'bell-outline' },
];

const SHARE_PACKS: { id: string; label: string; category: string; template: Template }[] = [
  { id: 'morning', label: 'Good Morning', category: 'All', template: 'Aura' },
  { id: 'monday', label: 'Monday Shiva', category: 'Shiva', template: 'Dark' },
  { id: 'saturday', label: 'Saturday Hanuman', category: 'Hanuman', template: 'Vibrant' },
  { id: 'festival', label: 'Festival Wish', category: 'All', template: 'Classic' },
  { id: 'blessing', label: 'Daily Blessing', category: 'All', template: 'Elegant' },
];

const STORAGE_KEYS = {
  favorites: 'favorites',
  creations: 'sankalp_creation_history',
};

type GeneratedCard = {
  id: string;
  image: GodImage;
  quote: Quote;
};

type CreationHistoryItem = {
  id: string;
  createdAt: string;
  packLabel: string;
  template: Template;
  card: GeneratedCard;
};

function getTodayMmdd() {
  const now = new Date();
  return `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getTodayFestival(data: ContentData | null) {
  const today = getTodayMmdd();
  return data?.festivals?.find((festival) => festival.mmdd === today) ?? null;
}

function getAutomaticSharePack(data: ContentData | null) {
  const festival = getTodayFestival(data);
  if (festival) {
    return { ...SHARE_PACKS.find((pack) => pack.id === 'festival')!, category: festival.godName };
  }

  const day = new Date().getDay();
  if (day === 1) return SHARE_PACKS.find((pack) => pack.id === 'monday')!;
  if (day === 6) return SHARE_PACKS.find((pack) => pack.id === 'saturday')!;
  return SHARE_PACKS.find((pack) => pack.id === 'blessing')!;
}

function pickCard(data: ContentData, excludeIds: string[], category: string = 'All') {
  const allAvailable = data.images.filter((img) => !excludeIds.includes(img.id));
  let pool = allAvailable.length > 0 ? allAvailable : data.images;

  if (category && category !== 'All') {
    const catFiltered = pool.filter(img => img.godName.toLowerCase().includes(category.toLowerCase()));
    if (catFiltered.length > 0) {
      pool = catFiltered;
    } else {
      const fallbackCatFiltered = data.images.filter(img => img.godName.toLowerCase().includes(category.toLowerCase()));
      if (fallbackCatFiltered.length > 0) pool = fallbackCatFiltered;
    }
  } else {
    const day = new Date().getDay();
    const dayGodMap: Record<number, string> = {
      0: 'Krishna', 1: 'Shiva', 2: 'Murugan', 3: 'Venkateswara', 4: 'Venkateswara', 5: 'Lakshmi', 6: 'Hanuman',
    };
    const todayGod = dayGodMap[day] ?? 'Krishna';
    const todayImages = pool.filter((img) => img.godName === todayGod);
    const otherImages = pool.filter((img) => img.godName !== todayGod);
    if (todayImages.length > 0 && otherImages.length > 0) {
      pool = Math.random() < 0.6 ? todayImages : otherImages;
    } else if (todayImages.length > 0) {
      pool = todayImages;
    }
  }

  let image = pool[Math.floor(Math.random() * pool.length)];
  const matchingQuotes = data.quotes.filter((q) => q.godName === image.godName);
  if (matchingQuotes.length === 0) {
    const imagesWithQuotes = pool.filter((img) =>
      data.quotes.some((q) => q.godName === img.godName)
    );
    if (imagesWithQuotes.length > 0) {
      image = imagesWithQuotes[Math.floor(Math.random() * imagesWithQuotes.length)];
      const newMatching = data.quotes.filter((q) => q.godName === image.godName);
      const quote = newMatching[Math.floor(Math.random() * newMatching.length)];
      return { image, quote };
    }
  }
  const quote = matchingQuotes.length > 0
    ? matchingQuotes[Math.floor(Math.random() * matchingQuotes.length)]
    : data.quotes[0];
  return { image, quote };
}

const CARD_WIDTH = SCREEN_WIDTH * 0.85;
const SPACING = 16;

const GOD_GREETINGS: Record<string, string> = {
  Krishna: 'జై శ్రీ కృష్ణ 🦚',
  Shiva: 'ఓం నమః శివాయ 🔱',
  Ganesha: 'ఓం గం గణపతయే నమః 🐘',
  Hanuman: 'జై శ్రీరామ్ 🚩',
  Rama: 'జై శ్రీరామ్ 🏹',
  Lakshmi: 'జై మా లక్ష్మి 🪷',
  Murugan: 'ఓం శరవణభవ 🦚',
  Durga: 'జై మాతా దీ 🗡️',
  Ayyappa: 'స్వామియే శరణం అయ్యప్ప 🔔',
  Narasimha: 'ఓం నమో నారాయణాయ 🦁',
  SaiBaba: 'ఓం సాయి రామ్ 🕊️',
  Venkateswara: 'ఓం నమో వేంకటేశాయ 🌸'
};

const FONTS = [
  { id: 'System', name: 'System' },
  { id: 'Modern', name: 'Ramabhadra_400Regular' },
  { id: 'Classic', name: 'TenaliRamakrishna_400Regular' },
  { id: 'Elegant', name: 'Mandali_400Regular' },
];

const AnimatedFavoriteButton = ({ isFavorite, onPress, style }: any) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    onPress();
    scaleAnim.setValue(1);
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.5,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      })
    ]).start();
  };

  return (
    <TouchableOpacity
      style={style}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Ionicons
          name={isFavorite ? "heart" : "heart-outline"}
          size={28}
          color={isFavorite ? "#FF4B4B" : "#FFF"}
        />
      </Animated.View>
    </TouchableOpacity>
  );
};

export default function App() {
  const [data, setData] = useState<ContentData | null>(null);
  const [cards, setCards] = useState<GeneratedCard[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const [selectedTemplate, setSelectedTemplate] = useState<Template>('Classic');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [userName, setUserName] = useState('');
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedFont, setSelectedFont] = useState('System');
  const [favorites, setFavorites] = useState<GeneratedCard[]>([]);
  const [hideFavoriteButton, setHideFavoriteButton] = useState(false);
  const { showAdThenExecute } = useInterstitialAd();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [creationHistory, setCreationHistory] = useState<CreationHistoryItem[]>([]);
  const [selectedSharePackId, setSelectedSharePackId] = useState('blessing');
  const autoPackAppliedRef = useRef(false);

  let [fontsLoaded] = useFonts({
    Ramabhadra_400Regular,
    TenaliRamakrishna_400Regular,
    Mandali_400Regular,
  });

  useEffect(() => {
    const loadLocalState = async () => {
      try {
        const [
          favoriteValue,
          creationsValue,
        ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.favorites),
          AsyncStorage.getItem(STORAGE_KEYS.creations),
        ]);

        if (favoriteValue) setFavorites(JSON.parse(favoriteValue));
        if (creationsValue) setCreationHistory(JSON.parse(creationsValue));
      } catch (error) {
        console.warn('Local state load failed:', error);
      }
    };

    loadLocalState();
  }, []);

  const toggleFavorite = (card: GeneratedCard) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setFavorites(prev => {
      const isFav = prev.some(f => f.id === card.id);
      const nextFavs = isFav ? prev.filter(f => f.id !== card.id) : [card, ...prev];
      AsyncStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(nextFavs));
      return nextFavs;
    });
  };

  const viewRefs = useRef<Record<string, View | null>>({});
  const flatListRef = useRef<FlatList>(null);

  const generateCardsForCategory = useCallback((category: string, append: boolean = false) => {
    if (category === 'Favorites') return;
    if (!data) return;
    setCards((prev) => {
      const recentIds = append ? prev.slice(-5).map(c => c.image.id) : [];
      const newCards: GeneratedCard[] = [];
      for (let i = 0; i < 5; i++) {
        const card = pickCard(data, [...recentIds, ...newCards.map(c => c.image.id)], category);
        newCards.push({
          id: Math.random().toString(),
          image: card.image,
          quote: card.quote,
        });
      }
      return append ? [...prev, ...newCards] : newCards;
    });
    if (!append) {
      setActiveIndex(0);
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
      }, 0);
    }
  }, [data]);

  useEffect(() => {
    const loadContent = async (retries = 3) => {
      console.log(`Fetching content (attempt ${4 - retries}):`, CONTENT_URL);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      try {
        const response = await fetch(`${CONTENT_URL}?t=${Date.now()}`, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const json = await response.json();
        const allQuotes = [
          ...(json.quotes || []),
          ...(json.quotes_bhagavad_gita || []),
          ...(json.quotes_ramayana || []),
          ...(json.quotes_upanishads || []),
          ...(json.quotes_mahabharata || []),
          ...(json.quotes_puranas || []),
          ...(json.quotes_modern_devotional || [])
        ];

        const d: ContentData = {
          images: json.images || [],
          quotes: allQuotes,
          festivals: json.festivals || [],
        };

        console.log('Loaded content:', d.images.length, 'images,', d.quotes.length, 'quotes');
        d.images = d.images.filter((img: GodImage) => {
          if (!img.url || img.url.includes('raw.githubusercontent.com')) return false;
          if (img.godName === 'Venkateshwara') img.godName = 'Venkateswara';
          img.url = img.url.trim();
          if (img.url.includes('res.cloudinary.com') && !img.url.match(/\.[a-zA-Z0-9]{3,4}$/)) {
            img.url += '.webp';
          }
          if (img.thumbUrl) {
            img.thumbUrl = img.thumbUrl.trim();
            if (img.thumbUrl.includes('res.cloudinary.com') && !img.thumbUrl.match(/\.[a-zA-Z0-9]{3,4}$/)) {
              img.thumbUrl += '.webp';
            }
          }
          return true;
        });
        d.quotes.forEach((q: Quote) => {
          if (q.godName === 'Venkateshwara') q.godName = 'Venkateswara';
        });
        setData(d);
      } catch (e: any) {
        clearTimeout(timeoutId);
        console.error('Content fetch error:', e);
        if (retries > 0) {
          console.log(`Retrying... (${retries} left)`);
          setTimeout(() => loadContent(retries - 1), 2000);
        } else {
          Alert.alert(
            'Internet Issue',
            'గమనిక: సర్వర్ నుండి డేటాను పొందలేకపోతున్నాము. దయచేసి మీ ఇంటర్నెట్ కనెక్షన్ తనిఖీ చేయండి.'
          );
        }
      }
    };

    loadContent();
  }, []);

  useEffect(() => {
    if (selectedCategory === 'Favorites') {
      setCards(favorites);
      setActiveIndex(0);
      setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: false }), 0);
    } else if (data) {
      generateCardsForCategory(selectedCategory, false);
    }
  }, [data, selectedCategory, generateCardsForCategory, favorites]);

  useEffect(() => {
    if (!data || autoPackAppliedRef.current) return;

    const automaticPack = getAutomaticSharePack(data);
    autoPackAppliedRef.current = true;
    setSelectedSharePackId(automaticPack.id);
    setSelectedTemplate(automaticPack.template);
    setSelectedCategory(automaticPack.category);
  }, [data]);

  const generateMoreCards = useCallback(() => {
    generateCardsForCategory(selectedCategory, true);
  }, [selectedCategory, generateCardsForCategory]);

  const handleShuffle = useCallback(() => {
    generateCardsForCategory(selectedCategory, false);
  }, [selectedCategory, generateCardsForCategory]);

  const onEndReached = () => {
    generateMoreCards();
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      const newIndex = viewableItems[0].index || 0;
      setActiveIndex(prev => {
        if (prev !== newIndex) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return newIndex;
      });
    }
  });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled && result.assets[0]) {
      setUserPhoto(result.assets[0].uri);
    }
  };

  const handleGenerateAndShare = async () => {
    if (isGenerating || cards.length === 0) return;
    setIsGenerating(true);
    setHideFavoriteButton(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const activeCardId = cards[activeIndex]?.id;
      const viewRef = viewRefs.current[activeCardId || ''];
      if (!viewRef) throw new Error('Card view not ready. Try scrolling slightly.');

      const uri = await captureRef(viewRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });
      const activeCard = cards[activeIndex];
      const selectedPack = SHARE_PACKS.find((pack) => pack.id === selectedSharePackId);
      if (activeCard) {
        const nextHistory: CreationHistoryItem[] = [
          {
            id: `${Date.now()}`,
            createdAt: new Date().toISOString(),
            packLabel: selectedPack?.label || 'Custom',
            template: selectedTemplate,
            card: activeCard,
          },
          ...creationHistory,
        ].slice(0, 12);
        setCreationHistory(nextHistory);
        await AsyncStorage.setItem(STORAGE_KEYS.creations, JSON.stringify(nextHistory));
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Show ad before sharing
      showAdThenExecute(async () => {
        await Sharing.shareAsync(uri);
      });
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', String(error));
    } finally {
      setIsGenerating(false);
      setHideFavoriteButton(false);
    }
  };

  const renderCard = ({ item }: { item: GeneratedCard }) => {
    const tStyle = TEMPLATE_STYLES[selectedTemplate];

    return (
      <View style={styles.cardWrapper}>
        <View
          ref={(el) => {
            viewRefs.current[item.id] = el;
          }}
          collapsable={false}
          renderToHardwareTextureAndroid={true}
          style={styles.card}
        >
          <Image
            key={failedImages[item.image.url] ? `fallback-${item.id}` : item.image.url}
            source={{ uri: failedImages[item.image.url] ? 'https://images.unsplash.com/photo-1610041321327-b7949b3cce5e?w=1080' : item.image.url }}
            placeholder={{ uri: item.image.thumbUrl }}
            style={StyleSheet.absoluteFillObject}
            contentFit="cover"
            cachePolicy="memory-disk"
            priority="high"
            transition={300}
            onError={(e) => {
              console.warn('Image load error:', e.error, item.image.url);
              // Only fallback if not already on fallback
              if (!failedImages[item.image.url]) {
                setFailedImages(prev => ({ ...prev, [item.image.url]: true }));
              }
            }}
            onLoad={() => console.log('Image loaded successfully:', item.image.url)}
          />
          <View style={[StyleSheet.absoluteFillObject, { backgroundColor: tStyle.overlay }]} />

          {!hideFavoriteButton && (
            <AnimatedFavoriteButton
              style={styles.favoriteBtn}
              isFavorite={favorites.some(f => f.id === item.id)}
              onPress={() => toggleFavorite(item)}
            />
          )}

          <View style={styles.cardContent}>
            <Text style={[
              styles.quoteText,
              { color: tStyle.textColor },
              !tStyle.textShadow && { textShadowColor: 'transparent' }
            ]}>
              {item.quote.text}
            </Text>

            <View style={styles.decorativeLine}>
              <View style={styles.line} />
              <MaterialCommunityIcons
                name="flower-outline"
                size={16}
                color="#FFD700"
                style={{ marginHorizontal: 8 }}
              />
              <View style={styles.line} />
            </View>

            <View style={styles.userPill}>
              <View style={styles.userPillImage}>
                {userPhoto ? (
                  <Image
                    source={{ uri: userPhoto }}
                    style={{ width: '100%', height: '100%', borderRadius: 20 }}
                  />
                ) : (
                  <MaterialCommunityIcons name="account" size={24} color="#FFD700" />
                )}
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.userPillName}>{userName || 'Your Name'}</Text>
                <Text style={styles.userPillSubtitle}>{GOD_GREETINGS[item.image.godName] || 'Om Shanti 🕊️'}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0A0A0A" />

        {/* HEADER — only on Home tab */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.headerTitle}>Sankalp</Text>
            </View>
          </View>

          {/* MAIN CARD CAROUSEL */}
          <View style={styles.cardContainer}>
            {cards.length > 0 ? (
              <FlatList
                ref={flatListRef}
                data={cards}
                extraData={[selectedTemplate, failedImages, favorites]}
                keyExtractor={(item) => item.id}
                renderItem={renderCard}
                horizontal
                showsHorizontalScrollIndicator={false}
                snapToInterval={CARD_WIDTH + SPACING}
                decelerationRate="fast"
                contentContainerStyle={{
                  paddingLeft: (SCREEN_WIDTH - CARD_WIDTH) / 2,
                  paddingRight: (SCREEN_WIDTH - CARD_WIDTH) / 2 - SPACING,
                }}
                onEndReached={onEndReached}
                onEndReachedThreshold={0.5}
                onViewableItemsChanged={onViewableItemsChanged.current}
                viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
              />
            ) : selectedCategory === 'Favorites' ? (
              <View style={[styles.cardWrapper, { paddingLeft: (SCREEN_WIDTH - CARD_WIDTH) / 2, marginRight: 0 }]}>
                <View style={[styles.card, { justifyContent: 'center', alignItems: 'center' }]}>
                  <MaterialCommunityIcons name="heart-outline" size={48} color="#FFD700" />
                  <Text style={{ color: '#aaa', marginTop: 12, fontSize: 14 }}>
                    No favorites yet
                  </Text>
                  <Text style={{ color: '#666', marginTop: 6, fontSize: 12 }}>
                    Tap ❤️ on cards to save
                  </Text>
                </View>
              </View>
            ) : (
              <View style={[styles.cardWrapper, { paddingLeft: (SCREEN_WIDTH - CARD_WIDTH) / 2, marginRight: 0 }]}>
                <View style={[styles.card, { justifyContent: 'center', alignItems: 'center' }]}>
                  <ActivityIndicator size="large" color="#FFD700" />
                </View>
              </View>
            )}
          </View>

          {/* SWIPE INDICATOR */}
          <View style={styles.swipeIndicatorArea}>
            <View style={styles.dots}>
              {[0, 1, 2, 3, 4].map((i) => (
                <View
                  key={i}
                  style={[styles.dot, (activeIndex % 5) === i && styles.activeDot]}
                />
              ))}
            </View>
            <View style={styles.swipeTextRow}>
              <Text style={styles.swipeText}>← Swipe left or right to explore →</Text>
              <MaterialCommunityIcons
                name="gesture-swipe"
                size={18}
                color="#888"
                style={{ marginLeft: 8 }}
              />
            </View>
          </View>

          {/* CATEGORIES */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScroll}
          >
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const isAll = cat.id === 'All';
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryPill,
                    isSelected && styles.categoryPillSelected,
                    isAll && !isSelected && styles.categoryPillAllOutlined,
                  ]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedCategory(cat.id);
                  }}
                >
                  <MaterialCommunityIcons
                    name={cat.icon as any}
                    size={16}
                    color="#FFD700"
                  />
                  <Text
                    style={[
                      styles.categoryText,
                      isSelected && styles.categoryTextSelected,
                      isAll ? { color: '#FFD700' } : { color: '#fff' },
                    ]}
                  >
                    {cat.id}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* TEMPLATES */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Choose Template</Text>
            <Text style={styles.seeAll}>See all</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.templatesScroll}
          >
            {TEMPLATES.map((t, idx) => {
              const isSel = selectedTemplate === t.id;
              const imgCount = data?.images?.length || 1;
              const imgData = data?.images?.[(idx + 2) % imgCount];
              const previewUrl =
                imgData?.url ||
                imgData?.thumbUrl ||
                'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1080';
              return (
                <TouchableOpacity
                  key={t.id}
                  style={styles.templateItem}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedTemplate(t.id);
                  }}
                >
                  <View style={[styles.templatePreview, isSel && styles.templatePreviewSelected]}>
                    <Image
                      source={{ uri: previewUrl }}
                      style={StyleSheet.absoluteFillObject}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                      onError={() => console.log('Template preview failed')}
                    />
                    <View style={[StyleSheet.absoluteFillObject, { backgroundColor: TEMPLATE_STYLES[t.id].overlay }]} />
                    {isSel && (
                      <View style={styles.templateCheck}>
                        <MaterialCommunityIcons name="check-circle" size={18} color="#FFD700" />
                      </View>
                    )}
                  </View>
                  <Text style={[styles.templateName, isSel && styles.templateNameSelected]}>
                    {t.id}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* PERSONALIZE */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Personalize Your Post</Text>
          </View>
          <View style={styles.personalizeRow}>
            <TouchableOpacity style={styles.addPhotoBtn} onPress={pickImage}>
              <Feather name="camera" size={18} color="#FFD700" style={{ marginRight: 8 }} />
              <Text style={styles.addPhotoText}>Add Photo</Text>
            </TouchableOpacity>
            <View style={styles.nameInputContainer}>
              <Feather name="user" size={18} color="#888" style={{ marginRight: 10 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.nameInputLabel}>Your Name</Text>
                <TextInput
                  style={styles.nameInput}
                  value={userName}
                  onChangeText={setUserName}
                  placeholder="Enter your name"
                  placeholderTextColor="#555"
                />
              </View>
            </View>
          </View>

          {/* SHUFFLE BUTTON */}
          <TouchableOpacity style={styles.shuffleBtn} onPress={handleShuffle}>
            <Ionicons name="shuffle" size={24} color="#fff" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.shuffleTitle}>Shuffle Image</Text>
              <Text style={styles.shuffleSub}>Get more random images & quotes</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#888" />
          </TouchableOpacity>
        </ScrollView>

        {/* FLOATING GENERATE BUTTON — Home tab only */}
        <View style={styles.floatingBottom}>
          <TouchableOpacity
            style={styles.generateBtn}
            onPress={handleGenerateAndShare}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <ActivityIndicator color="#000" />
            ) : (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="sparkles" size={20} color="#000" style={{ marginRight: 8 }} />
                  <Text style={styles.generateBtnText}>Generate & Share</Text>
                </View>
                <Text style={styles.generateBtnSub}>Create and share your devotional post</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerProfilePic: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#222',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 4,
  },
  historyScroll: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 12,
  },
  historyCard: {
    width: 104,
    height: 140,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#171717',
  },
  historyImage: {
    ...StyleSheet.absoluteFillObject,
  },
  historyOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.32)',
  },
  historyPack: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 28,
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  historyGod: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 10,
    color: '#FFD700',
    fontSize: 11,
    fontWeight: '700',
  },

  cardContainer: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 8,
  },
  cardWrapper: {
    width: CARD_WIDTH,
    marginRight: SPACING,
  },
  card: {
    flex: 1,
    height: SCREEN_HEIGHT * 0.52,
    borderRadius: 24,
    backgroundColor: '#1a1a1a',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#333',
  },
  favoriteBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 20,
    padding: 8,
  },
  cardContent: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 20,
    paddingBottom: 24,
  },
  quoteText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 32,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  decorativeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  line: {
    height: 1,
    width: 40,
    backgroundColor: 'rgba(255,215,0,0.4)',
  },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20,20,20,0.75)',
    borderRadius: 30,
    padding: 8,
    paddingRight: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  userPillImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  userPillName: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  userPillSubtitle: {
    color: '#aaa',
    fontSize: 12,
    marginTop: 2,
  },

  swipeIndicatorArea: {
    alignItems: 'center',
    marginBottom: 24,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#444',
  },
  activeDot: {
    width: 16,
    backgroundColor: '#FFD700',
  },
  swipeTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  swipeText: {
    color: '#888',
    fontSize: 12,
  },

  categoriesScroll: {
    paddingHorizontal: 16,
    gap: 10,
    paddingBottom: 8,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: '#161616',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  categoryPillSelected: {
    borderColor: '#FFD700',
  },
  categoryPillAllOutlined: {
    borderColor: '#FFD700',
    backgroundColor: 'transparent',
  },
  categoryText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '600',
  },
  categoryTextSelected: {
    color: '#FFD700',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  seeAll: {
    color: '#FFD700',
    fontSize: 13,
    fontWeight: '600',
  },

  templatesScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  templateItem: {
    alignItems: 'center',
    width: 80,
  },
  templatePreview: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: '#222',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: 8,
  },
  templatePreviewSelected: {
    borderColor: '#FFD700',
  },
  templateCheck: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#000',
    borderRadius: 10,
  },
  templateName: {
    color: '#aaa',
    fontSize: 12,
    fontWeight: '500',
  },
  templateNameSelected: {
    color: '#FFD700',
    fontWeight: 'bold',
  },

  personalizeRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginTop: 4,
  },
  addPhotoBtn: {
    flex: 0.35,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#222',
    paddingVertical: 14,
  },
  addPhotoText: {
    color: '#FFD700',
    fontSize: 13,
    fontWeight: '600',
  },
  nameInputContainer: {
    flex: 0.65,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#222',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  nameInputLabel: {
    color: '#888',
    fontSize: 10,
    marginBottom: 2,
  },
  nameInput: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    padding: 0,
  },

  shuffleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161616',
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 24,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#222',
  },
  shuffleTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  shuffleSub: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },

  floatingBottom: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  generateBtn: {
    flex: 1,
    backgroundColor: '#E5C07B',
    borderRadius: 28,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  generateBtnText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  generateBtnSub: {
    color: 'rgba(0,0,0,0.6)',
    fontSize: 11,
    marginTop: 2,
    fontWeight: '600',
  },
  // ── Bottom Tab Bar ──────────────────────────────────────────────────────
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#111',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    paddingBottom: 8,
    paddingTop: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 3,
  },
  tabLabel: {
    color: '#555',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  tabLabelActive: {
    color: '#FFD700',
  },
  playingDot: {
    position: 'absolute',
    top: -1,
    right: -3,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    borderWidth: 1.5,
    borderColor: '#111',
  },
});