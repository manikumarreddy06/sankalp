import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  Dimensions,
  ActivityIndicator,
  Animated,
  RefreshControl,
} from 'react-native';
import { Image } from 'expo-image';
import { Audio, AVPlaybackStatus } from 'expo-av';
import { BlurView } from 'expo-blur';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Ionicons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Slider from '@react-native-community/slider';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.85;

type AudioBook = {
  id: string;
  title: string;
  titleTelugu: string;
  author: string;
  narrator?: string;
  description: string;
  coverImage: string;
  totalChapters: number;
  totalDuration: string;
  category: string;
  language: string;
  source: string;
  audioUrl: string;
  chapters?: Chapter[];
};

type Chapter = {
  id: string;
  number: number;
  title: string;
  duration: string;
  audioUrl: string;
};

const AUDIO_LIBRARY: AudioBook[] = [
  {
    id: 'bhagavad-gita',
    title: 'Bhagavad Gita',
    titleTelugu: 'భాగవత గీత',
    author: 'Vyasa',
    narrator: 'Chris Masterson',
    description: 'A timeless spiritual dialogue between Krishna and Arjuna on the battlefield of Kurukshetra. This sacred text explores duty, devotion, and the path to enlightenment.',
    coverImage: 'https://images.unsplash.com/photo-1629305204701-4fc7ef1e9d2e?w=800',
    totalChapters: 18,
    totalDuration: '3h 25m',
    category: 'Spiritual',
    language: 'English',
    source: 'LibriVox',
    audioUrl: 'https://archive.org/download/bhagavadgita_librivox/bg_01_arjun_vishad_yog_64kb.mp3',
    chapters: [
      { id: 'ch1', number: 1, title: 'Arjuna Vishada Yoga - Of the Distress of Arjuna', duration: '09:40', audioUrl: 'https://archive.org/download/bhagavadgita_librivox/bg_01_arjun_vishad_yog_64kb.mp3' },
      { id: 'ch2', number: 2, title: 'Sankhya Yoga - Of Doctrines', duration: '17:56', audioUrl: 'https://archive.org/download/bhagavadgita_librivox/bg_02_sankhya_yog_64kb.mp3' },
      { id: 'ch3', number: 3, title: 'Karma Yoga - Virtue in Work', duration: '08:59', audioUrl: 'https://archive.org/download/bhagavadgita_librivox/bg_03_karma_yog_64kb.mp3' },
      { id: 'ch4', number: 4, title: 'Jnana Yoga - Of the Religion of Knowledge', duration: '09:42', audioUrl: 'https://archive.org/download/bhagavadgita_librivox/bg_04_jnana_yog_64kb.mp3' },
      { id: 'ch5', number: 5, title: 'Karma Sannyasa Yoga - Of Religion by Renouncing Fruit of Works', duration: '07:36', audioUrl: 'https://archive.org/download/bhagavadgita_librivox/bg_05_karm_sanyas_64kb.mp3' },
    ],
  },
  {
    id: 'ramayana',
    title: 'Ramayana',
    titleTelugu: 'రామాయణ',
    author: 'Valmiki',
    narrator: 'Raju Venkate',
    description: 'The ancient Sanskrit epic depicting the journey of Prince Rama to rescue his wife Sita from the demon king Ravana. A tale of duty, honor, and devotion.',
    coverImage: 'https://images.unsplash.com/photo-1600456899124-4b2a053fb4af?w=800',
    totalChapters: 7,
    totalDuration: '6h 51m',
    category: 'Epic',
    language: 'English',
    source: 'LibriVox',
    audioUrl: 'https://archive.org/download/ramayana_book1_0211_librivox/RamayanaBook1_01_intro.mp3',
  },
  {
    id: 'mahabharata',
    title: 'Mahabharata',
    titleTelugu: 'महाभारत',
    author: 'Vyasa',
    narrator: 'Mark Nelson',
    description: 'The epic tale of the Kurukshetra war between the Pandavas and Kauravas. Contains profound philosophical teachings including the Bhagavad Gita.',
    coverImage: 'https://images.unsplash.com/photo-1590486803837-1c5c6deb1e22?w=800',
    totalChapters: 18,
    totalDuration: '6h 25m',
    category: 'Epic',
    language: 'English',
    source: 'Loyal Books',
    audioUrl: 'https://www.loyalbooks.com/get-file/audio/mahabharata/mahabharata-c00.mp3',
  },
  {
    id: 'patanjali-yoga',
    title: 'Yoga Sutras of Patanjali',
    titleTelugu: 'పతఞ్జలి యోగసూత్రాలు',
    author: 'Patanjali',
    narrator: 'John',
    description: 'The foundational text of yoga philosophy, presenting the Eight Limbs of Yoga for spiritual enlightenment and self-realization.',
    coverImage: 'https://images.unsplash.com/photo-1544367567-0f2fcb2e2c19?w=800',
    totalChapters: 4,
    totalDuration: '1h 15m',
    category: 'Philosophy',
    language: 'English',
    source: 'LibriVox',
    audioUrl: 'https://archive.org/download/yogasutras_patanjali_librivox/YogaSutraPatanjali_01_001.mp3',
  },
  {
    id: 'upanishads',
    title: 'Upanishads',
    titleTelugu: 'ఉపనిషద్',
    author: 'Multiple Sages',
    narrator: 'Vignesh',
    description: 'Ancient philosophical texts exploring the nature of reality, the self, and the universe. The concluding portion of the Vedas.',
    coverImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    totalChapters: 10,
    totalDuration: '2h 30m',
    category: 'Philosophy',
    language: 'English',
    source: 'LibriVox',
    audioUrl: 'https://archive.org/download/upanishads_1105_librivox/upanishads_01.mp3',
  },
  {
    id: 'bhagavata-purana',
    title: 'Bhagavata Purana',
    titleTelugu: 'భాగవత פּురాణ',
    author: 'Vyasa',
    narrator: 'K. G. C. Narayanan',
    description: 'The devotional account of Lord Krishna\'s life and pastimes, including the Bhagavata tradition.',
    coverImage: 'https://images.unsplash.com/photo-1603886162375-eb16a5f09fa5?w=800',
    totalChapters: 12,
    totalDuration: '8h 45m',
    category: 'Purana',
    language: 'English',
    source: 'Archive.org',
    audioUrl: 'https://archive.org/download/BhagavataPurana/Bhagavata_Purana_01.mp3',
  },
];

const CATEGORIES = [
  { id: 'All', label: 'All', icon: 'bookshelf' },
  { id: 'Epic', label: 'Epics', icon: 'sword-cross' },
  { id: 'Spiritual', label: 'Spiritual', icon: 'meditation' },
  { id: 'Philosophy', label: 'Philosophy', icon: 'brain' },
  { id: 'Purana', label: 'Puranas', icon: 'book-open-variant' },
];

const PLAYER_STORAGE_KEY = 'sankalp_audiobooks_progress';

export default function AudioBooksScreen() {
  const insets = useSafeAreaInsets();
  
  const [books, setBooks] = useState<AudioBook[]>(AUDIO_LIBRARY);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBook, setSelectedBook] = useState<AudioBook | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentChapterIdx, setCurrentChapterIdx] = useState(0);
  const [playbackStatus, setPlaybackStatus] = useState<AVPlaybackStatus | null>(null);
  const [loadingBookId, setLoadingBookId] = useState<string | null>(null);
  const [showMiniPlayer, setShowMiniPlayer] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  const soundRef = useRef<Audio.Sound | null>(null);
  const scrollOffsetY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    return () => {
      soundRef.current?.unloadAsync();
    };
  }, []);

  const filteredBooks = selectedCategory === 'All' 
    ? books 
    : books.filter(b => b.category === selectedCategory);

  const currentChapter = selectedBook?.chapters?.[currentChapterIdx];
  const durationMillis = playbackStatus?.isLoaded && playbackStatus.durationMillis 
    ? playbackStatus.durationMillis 
    : 0;
  const currentPositionMillis = playbackStatus?.isLoaded ? playbackStatus.positionMillis : 0;
  const sliderValue = durationMillis > 0 ? currentPositionMillis / durationMillis : 0;

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const playBook = async (book: AudioBook) => {
    if (selectedBook?.id === book.id) {
      await togglePlayPause();
      return;
    }
    
    setLoadingBookId(book.id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }
      
      const { sound } = await Audio.Sound.createAsync(
        { uri: book.audioUrl },
        { shouldPlay: true, volume: 0.85, progressUpdateIntervalMillis: 250 }
      );
      
      sound.setOnPlaybackStatusUpdate((status) => {
        setPlaybackStatus(status);
        if (status.isLoaded) {
          setIsPlaying(status.isPlaying);
          if (status.didJustFinish) {
            handleNextChapter();
          }
        }
      });
      
      soundRef.current = sound;
      setSelectedBook(book);
      setCurrentChapterIdx(0);
      setShowMiniPlayer(true);
    } catch (error) {
      console.error('Audio playback error:', error);
    } finally {
      setLoadingBookId(null);
    }
  };

  const togglePlayPause = async () => {
    if (!soundRef.current) return;
    
    try {
      const status = await soundRef.current.getStatusAsync();
      if (!status.isLoaded) return;
      
      if (status.isPlaying) {
        await soundRef.current.pauseAsync();
      } else {
        await soundRef.current.playAsync();
      }
    } catch (error) {
      console.error('Toggle error:', error);
    }
  };

  const handleNextChapter = async () => {
    if (!selectedBook?.chapters || currentChapterIdx >= selectedBook.chapters.length - 1) {
      setIsPlaying(false);
      return;
    }
    
    const nextIdx = currentChapterIdx + 1;
    setCurrentChapterIdx(nextIdx);
    
    const nextChapter = selectedBook.chapters[nextIdx];
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }
      
      const { sound } = await Audio.Sound.createAsync(
        { uri: nextChapter.audioUrl },
        { shouldPlay: true, volume: 0.85 }
      );
      
      sound.setOnPlaybackStatusUpdate((status) => {
        setPlaybackStatus(status);
        if (status.isLoaded) {
          setIsPlaying(status.isPlaying);
          if (status.didJustFinish) {
            handleNextChapter();
          }
        }
      });
      
      soundRef.current = sound;
    } catch (error) {
      console.error('Next chapter error:', error);
    }
  };

  const handlePrevChapter = async () => {
    if (currentChapterIdx === 0 || !selectedBook?.chapters) return;
    
    const prevIdx = currentChapterIdx - 1;
    setCurrentChapterIdx(prevIdx);
    
    const prevChapter = selectedBook.chapters[prevIdx];
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }
      
      const { sound } = await Audio.Sound.createAsync(
        { uri: prevChapter.audioUrl },
        { shouldPlay: true, volume: 0.85 }
      );
      
      sound.setOnPlaybackStatusUpdate((status) => {
        setPlaybackStatus(status);
        if (status.isLoaded) {
          setIsPlaying(status.isPlaying);
        }
      });
      
      soundRef.current = sound;
    } catch (error) {
      console.error('Prev chapter error:', error);
    }
  };

  const onSeekComplete = async (value: number) => {
    if (!soundRef.current || !durationMillis) return;
    
    const seekPos = Math.max(0, Math.min(durationMillis, value * durationMillis));
    await soundRef.current.setPositionAsync(seekPos);
  };

  const renderBookCard = ({ item, index }: { item: AudioBook; index: number }) => (
    <TouchableOpacity
      style={[styles.bookCard, index === 0 && { marginLeft: 16 }]}
      onPress={() => playBook(item)}
      activeOpacity={0.8}
    >
      <View style={styles.bookCoverContainer}>
        <Image
          source={{ uri: item.coverImage }}
          style={styles.bookCover}
          contentFit="cover"
          transition={300}
        />
        <View style={styles.bookOverlay}>
          <View style={styles.playButton}>
            {loadingBookId === item.id ? (
              <ActivityIndicator size="small" color="#FFD700" />
            ) : (
              <MaterialCommunityIcons 
                name={selectedBook?.id === item.id && isPlaying ? 'pause' : 'play'} 
                size={24} 
                color="#000" 
              />
            )}
          </View>
        </View>
        <View style={styles.durationBadge}>
          <Ionicons name="time-outline" size={12} color="#FFF" />
          <Text style={styles.durationText}>{item.totalDuration}</Text>
        </View>
      </View>
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.bookAuthor}>{item.author}</Text>
        <View style={styles.bookMeta}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
          <Text style={styles.chapterCount}>
            <Ionicons name="list-outline" size={12} /> {item.totalChapters} chapters
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderMiniPlayer = () => (
    showMiniPlayer && selectedBook && (
      <View style={[styles.miniPlayer, { bottom: insets.bottom + 16 }]}>
        <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={styles.miniContent}>
          <Image 
            source={{ uri: selectedBook.coverImage }} 
            style={styles.miniArt}
          />
          <View style={styles.miniInfo}>
            <Text style={styles.miniTitle} numberOfLines={1}>{selectedBook.title}</Text>
            <Text style={styles.miniSubtitle} numberOfLines={1}>
              {currentChapter?.title || selectedBook.author}
            </Text>
          </View>
          <View style={styles.miniControls}>
            <TouchableOpacity onPress={handlePrevChapter}>
              <Ionicons name="play-skip-back" size={24} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity onPress={togglePlayPause} style={{ marginHorizontal: 12 }}>
              <Ionicons name={isPlaying ? 'pause' : 'play'} size={28} color="#FFD700" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleNextChapter}>
              <Ionicons name="play-skip-forward" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.miniProgress}>
          <View style={[styles.miniProgressBar, { width: `${sliderValue * 100}%` }]} />
        </View>
      </View>
    )
  );

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View>
          <Text style={styles.headerEyebrow}>Sacred Wisdom</Text>
          <Text style={styles.headerTitle}>Audio Books</Text>
        </View>
        <TouchableOpacity style={styles.searchBtn}>
          <Feather name="search" size={20} color="#FFF" />
        </TouchableOpacity>
      </Animated.View>

      <Animated.ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesScroll}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollOffsetY } } }],
          { useNativeDriver: false }
        )}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.categoryPill,
              selectedCategory === cat.id && styles.categoryPillActive,
            ]}
            onPress={() => setSelectedCategory(cat.id)}
          >
            <MaterialCommunityIcons
              name={cat.icon as any}
              size={16}
              color={selectedCategory === cat.id ? '#000' : '#FFD700'}
            />
            <Text
              style={[
                styles.categoryText,
                selectedCategory === cat.id && styles.categoryTextActive,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </Animated.ScrollView>

      <FlatList
        data={filteredBooks}
        renderItem={renderBookCard}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + 16}
        decelerationRate="fast"
        contentContainerStyle={styles.booksListContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFD700"
            colors={['#FFD700']}
          />
        }
      />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Featured Collections</Text>
      </View>

      <ScrollView style={styles.collectionsList} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.collectionCard}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1629305204701-4b7e3c2e2a2e?w=800' }}
            style={styles.collectionImage}
            contentFit="cover"
          />
          <View style={styles.collectionOverlay}>
            <Text style={styles.collectionTitle}>Vedic Wisdom</Text>
            <Text style={styles.collectionSubtitle}>12 Books • 24 Hours</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.collectionCard}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1600456899124-4b2a053fb4af?w=800' }}
            style={styles.collectionImage}
            contentFit="cover"
          />
          <View style={styles.collectionOverlay}>
            <Text style={styles.collectionTitle}>Epic Tales</Text>
            <Text style={styles.collectionSubtitle}>8 Books • 18 Hours</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.collectionCard}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1544367567-0f2fcb2e2c19?w=800' }}
            style={styles.collectionImage}
            contentFit="cover"
          />
          <View style={styles.collectionOverlay}>
            <Text style={styles.collectionTitle}>Yoga & Philosophy</Text>
            <Text style={styles.collectionSubtitle}>6 Books • 10 Hours</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>

      {renderMiniPlayer()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerEyebrow: {
    color: '#888',
    fontSize: 12,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#FFD700',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 2,
  },
  searchBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoriesScroll: {
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 16,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1A1A1A',
    gap: 6,
  },
  categoryPillActive: {
    backgroundColor: '#FFD700',
  },
  categoryText: {
    color: '#FFD700',
    fontSize: 13,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: '#000',
  },
  booksListContent: {
    paddingRight: 16,
  },
  bookCard: {
    marginRight: 16,
    width: CARD_WIDTH * 0.65,
  },
  bookCoverContainer: {
    height: CARD_WIDTH * 0.65 * 1.4,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1A1A1A',
  },
  bookCover: {
    width: '100%',
    height: '100%',
  },
  bookOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFD700',
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  durationText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '600',
  },
  bookInfo: {
    paddingTop: 12,
  },
  bookTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  bookAuthor: {
    color: '#888',
    fontSize: 13,
    marginTop: 2,
  },
  bookMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: 'rgba(255,215,0,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  categoryBadgeText: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: '600',
  },
  chapterCount: {
    color: '#666',
    fontSize: 11,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  collectionsList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  collectionCard: {
    height: 140,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  collectionImage: {
    ...StyleSheet.absoluteFillObject,
  },
  collectionOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 16,
    justifyContent: 'flex-end',
  },
  collectionTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '800',
  },
  collectionSubtitle: {
    color: '#FFD700',
    fontSize: 13,
    marginTop: 4,
  },
  miniPlayer: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 70,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  miniContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  miniArt: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  miniInfo: {
    flex: 1,
    marginLeft: 12,
  },
  miniTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  miniSubtitle: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
  miniControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniProgress: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  miniProgressBar: {
    height: 3,
    backgroundColor: '#FFD700',
  },
});