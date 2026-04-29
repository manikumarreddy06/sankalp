import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from 'react';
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
  Modal,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { Audio, AVPlaybackStatus } from 'expo-av';
import { BlurView } from 'expo-blur';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Ionicons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Slider from '@react-native-community/slider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BOOKS, Book, AudioChapter } from '../data/books';

const { width: SW, height: SH } = Dimensions.get('window');

// ─── Storage ─────────────────────────────────────────────────────────────────

const AUDIO_PROGRESS_KEY = 'sankalp_audio_progress';
const HIGHLIGHTS_KEY = 'sankalp_highlights';
const READ_PROGRESS_KEY = 'sankalp_read_progress';

type AudioProgress = Record<string, { chapterIdx: number; positionMillis: number; lastPlayed: string }>;
type Highlights = Record<string, Record<string, string>>;
type ReadProgress = Record<string, { chapterIdx: number; lastRead: string }>;

async function loadJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
async function saveJson(key: string, value: unknown) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatMs(ms: number) {
  if (!ms || isNaN(ms)) return '0:00';
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

const SPEEDS = [0.75, 1.0, 1.25, 1.5, 2.0];
const HIGHLIGHT_COLORS = [
  { label: 'Gold', color: 'rgba(255,215,0,0.35)' },
  { label: 'Green', color: 'rgba(34,197,94,0.35)' },
  { label: 'Blue', color: 'rgba(96,165,250,0.35)' },
  { label: 'Pink', color: 'rgba(244,114,182,0.35)' },
  { label: 'None', color: 'transparent' },
];
const CATEGORIES = ['All', 'Spiritual', 'Epic', 'Philosophy', 'Purana', 'Stories'];

// ─── Sub-components ──────────────────────────────────────────────────────────

function CategoryPills({ active, onSelect }: { active: string; onSelect: (c: string) => void }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.pillsRow}
    >
      {CATEGORIES.map((c) => (
        <TouchableOpacity
          key={c}
          onPress={() => onSelect(c)}
          style={[s.pill, active === c && s.pillActive]}
        >
          <Text style={[s.pillText, active === c && s.pillTextActive]}>{c}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

function BookCard({ book, onPress, progress }: { book: Book; onPress: () => void; progress?: { chapterIdx: number } }) {
  return (
    <TouchableOpacity style={s.bookCard} onPress={onPress} activeOpacity={0.85}>
      <View style={s.bookCoverWrap}>
        <Image source={{ uri: book.coverImage }} style={s.bookCover} contentFit="cover" transition={200} />
        <View style={s.bookCoverOverlay} />
        <View style={s.bookTypeBadge}>
          <Ionicons name={book.type === 'audio' ? 'headset' : 'book'} size={11} color="#FFD700" />
          <Text style={s.bookTypeBadgeText}>{book.type === 'audio' ? 'Audio' : 'eBook'}</Text>
        </View>
        {progress && (
          <View style={s.resumeBadge}>
            <Ionicons name="refresh" size={10} color="#fff" />
            <Text style={s.resumeText}>Resume</Text>
          </View>
        )}
      </View>
      <Text style={s.bookTitle} numberOfLines={2}>{book.title}</Text>
      <Text style={s.bookAuthorSmall} numberOfLines={1}>{book.author.split('•')[0].trim()}</Text>
      <View style={s.bookMeta}>
        <View style={s.catBadge}>
          <Text style={s.catBadgeText}>{book.category}</Text>
        </View>
        <Text style={s.chCountText}>
          {book.totalChapters} {book.type === 'audio' ? 'chapters' : 'chapters'}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function AudioBooksScreen() {
  const insets = useSafeAreaInsets();

  // Navigation
  const [view, setView] = useState<'library' | 'player' | 'reader'>('library');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  // Library filters
  const [activeTab, setActiveTab] = useState<'audio' | 'ebook'>('audio');
  const [category, setCategory] = useState('All');

  // Persistent state
  const [audioProgress, setAudioProgress] = useState<AudioProgress>({});
  const [highlights, setHighlights] = useState<Highlights>({});
  const [readProgress, setReadProgress] = useState<ReadProgress>({});

  // Audio player state
  const soundRef = useRef<Audio.Sound | null>(null);
  const saveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [currentChapterIdx, setCurrentChapterIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [playbackMs, setPlaybackMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [showChapters, setShowChapters] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [sliderVal, setSliderVal] = useState(0);

  // eBook reader state
  const [readerChapterIdx, setReaderChapterIdx] = useState(0);
  const [fontSize, setFontSize] = useState(16);
  const [highlightPickerParagraph, setHighlightPickerParagraph] = useState<string | null>(null);

  // Load persisted state on mount
  useEffect(() => {
    (async () => {
      const [ap, hl, rp] = await Promise.all([
        loadJson<AudioProgress>(AUDIO_PROGRESS_KEY, {}),
        loadJson<Highlights>(HIGHLIGHTS_KEY, {}),
        loadJson<ReadProgress>(READ_PROGRESS_KEY, {}),
      ]);
      setAudioProgress(ap);
      setHighlights(hl);
      setReadProgress(rp);
    })();

    return () => {
      soundRef.current?.unloadAsync();
      if (saveIntervalRef.current) clearInterval(saveIntervalRef.current);
    };
  }, []);

  // ── Filtered books ──────────────────────────────────────────────────────────

  const filteredBooks = useMemo(() => {
    return BOOKS.filter((b) => {
      if (b.type !== activeTab) return false;
      if (category !== 'All' && b.category !== category) return false;
      return true;
    });
  }, [activeTab, category]);

  // ── Audio helpers ───────────────────────────────────────────────────────────

  const clearSaveInterval = useCallback(() => {
    if (saveIntervalRef.current) {
      clearInterval(saveIntervalRef.current);
      saveIntervalRef.current = null;
    }
  }, []);

  const saveAudioPosition = useCallback(async (bookId: string, chIdx: number, posMs: number) => {
    setAudioProgress((prev) => {
      const next = { ...prev, [bookId]: { chapterIdx: chIdx, positionMillis: posMs, lastPlayed: new Date().toISOString() } };
      saveJson(AUDIO_PROGRESS_KEY, next);
      return next;
    });
  }, []);

  const loadChapter = useCallback(async (book: Book, chIdx: number, startMs = 0) => {
    if (!book.audioChapters) return;
    const chapter = book.audioChapters[chIdx];
    if (!chapter) return;

    setIsLoading(true);
    clearSaveInterval();

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
      });

      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: chapter.audioUrl },
        { shouldPlay: true, positionMillis: startMs, rate: playbackSpeed, shouldCorrectPitch: true, volume: 1.0, progressUpdateIntervalMillis: 500 },
      );

      sound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
        if (status.isLoaded) {
          setIsPlaying(status.isPlaying);
          setDurationMs(status.durationMillis ?? 0);
          if (!isDragging) {
            setPlaybackMs(status.positionMillis);
            if (status.durationMillis && status.durationMillis > 0) {
              setSliderVal(status.positionMillis / status.durationMillis);
            }
          }
          if (status.didJustFinish) {
            handleNextChapter();
          }
        }
      });

      soundRef.current = sound;
      setCurrentChapterIdx(chIdx);

      saveIntervalRef.current = setInterval(() => {
        soundRef.current?.getStatusAsync().then((st) => {
          if (st.isLoaded && st.isPlaying) {
            saveAudioPosition(book.id, chIdx, st.positionMillis);
          }
        });
      }, 5000);
    } catch (err) {
      console.warn('Audio load error:', err);
    } finally {
      setIsLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearSaveInterval, saveAudioPosition, playbackSpeed]);

  const openAudioBook = useCallback(async (book: Book) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedBook(book);
    setView('player');
    setIsPlaying(false);
    setPlaybackMs(0);
    setDurationMs(0);
    setSliderVal(0);
    setShowChapters(false);

    const saved = audioProgress[book.id];
    const chIdx = saved?.chapterIdx ?? 0;
    const posMs = saved?.positionMillis ?? 0;
    await loadChapter(book, chIdx, posMs);
  }, [audioProgress, loadChapter]);

  const togglePlayPause = useCallback(async () => {
    if (!soundRef.current) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const st = await soundRef.current.getStatusAsync();
    if (!st.isLoaded) return;
    if (st.isPlaying) {
      await soundRef.current.pauseAsync();
      if (selectedBook) saveAudioPosition(selectedBook.id, currentChapterIdx, st.positionMillis);
    } else {
      await soundRef.current.playAsync();
    }
  }, [currentChapterIdx, saveAudioPosition, selectedBook]);

  const handleNextChapter = useCallback(async () => {
    if (!selectedBook?.audioChapters) return;
    if (currentChapterIdx >= selectedBook.audioChapters.length - 1) {
      setIsPlaying(false);
      return;
    }
    const next = currentChapterIdx + 1;
    await loadChapter(selectedBook, next, 0);
  }, [currentChapterIdx, loadChapter, selectedBook]);

  const handlePrevChapter = useCallback(async () => {
    if (!selectedBook?.audioChapters || currentChapterIdx === 0) return;
    await loadChapter(selectedBook, currentChapterIdx - 1, 0);
  }, [currentChapterIdx, loadChapter, selectedBook]);

  const seekRelative = useCallback(async (deltaMs: number) => {
    if (!soundRef.current) return;
    const st = await soundRef.current.getStatusAsync();
    if (!st.isLoaded) return;
    const target = Math.max(0, Math.min(st.durationMillis ?? 0, st.positionMillis + deltaMs));
    await soundRef.current.setPositionAsync(target);
  }, []);

  const onSliderComplete = useCallback(async (val: number) => {
    setIsDragging(false);
    if (!soundRef.current || durationMs === 0) return;
    const pos = Math.floor(val * durationMs);
    await soundRef.current.setPositionAsync(pos);
    if (selectedBook) saveAudioPosition(selectedBook.id, currentChapterIdx, pos);
  }, [currentChapterIdx, durationMs, saveAudioPosition, selectedBook]);

  const changeSpeed = useCallback(async () => {
    if (!soundRef.current) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const idx = SPEEDS.indexOf(playbackSpeed);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setPlaybackSpeed(next);
    const st = await soundRef.current.getStatusAsync();
    if (st.isLoaded) {
      await soundRef.current.setRateAsync(next, true);
    }
  }, [playbackSpeed]);

  const closePlayer = useCallback(async () => {
    clearSaveInterval();
    if (soundRef.current) {
      const st = await soundRef.current.getStatusAsync();
      if (st.isLoaded && selectedBook) {
        saveAudioPosition(selectedBook.id, currentChapterIdx, st.positionMillis);
      }
      await soundRef.current.pauseAsync();
    }
    setView('library');
  }, [clearSaveInterval, currentChapterIdx, saveAudioPosition, selectedBook]);

  // ── eBook helpers ───────────────────────────────────────────────────────────

  const openEBook = useCallback((book: Book) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedBook(book);
    const saved = readProgress[book.id];
    setReaderChapterIdx(saved?.chapterIdx ?? 0);
    setView('reader');
  }, [readProgress]);

  const saveReadProgress = useCallback((bookId: string, chIdx: number) => {
    setReadProgress((prev) => {
      const next = { ...prev, [bookId]: { chapterIdx: chIdx, lastRead: new Date().toISOString() } };
      saveJson(READ_PROGRESS_KEY, next);
      return next;
    });
  }, []);

  const setHighlightForParagraph = useCallback((paragraphId: string, color: string) => {
    if (!selectedBook) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setHighlights((prev) => {
      const bookHighlights = { ...(prev[selectedBook.id] ?? {}) };
      if (color === 'transparent') {
        delete bookHighlights[paragraphId];
      } else {
        bookHighlights[paragraphId] = color;
      }
      const next = { ...prev, [selectedBook.id]: bookHighlights };
      saveJson(HIGHLIGHTS_KEY, next);
      return next;
    });
    setHighlightPickerParagraph(null);
  }, [selectedBook]);

  const bookHighlights = selectedBook ? (highlights[selectedBook.id] ?? {}) : {};

  // ── Render: Library ─────────────────────────────────────────────────────────

  const renderLibrary = () => (
    <View style={{ flex: 1 }}>
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <View>
          <Text style={s.headerEyebrow}>Sacred Library</Text>
          <Text style={s.headerTitle}>Holy Scriptures</Text>
        </View>
        <View style={s.headerRight}>
          <View style={s.bookCountBadge}>
            <Ionicons name="book" size={12} color="#FFD700" />
            <Text style={s.bookCountText}>{BOOKS.length} Books</Text>
          </View>
        </View>
      </View>

      {/* Tab Bar */}
      <View style={s.tabBar}>
        <TouchableOpacity
          style={[s.tab, activeTab === 'audio' && s.tabActive]}
          onPress={() => setActiveTab('audio')}
        >
          <Ionicons name="headset" size={16} color={activeTab === 'audio' ? '#000' : '#FFD700'} />
          <Text style={[s.tabText, activeTab === 'audio' && s.tabTextActive]}>Audio Books</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.tab, activeTab === 'ebook' && s.tabActive]}
          onPress={() => setActiveTab('ebook')}
        >
          <Ionicons name="book" size={16} color={activeTab === 'ebook' ? '#000' : '#FFD700'} />
          <Text style={[s.tabText, activeTab === 'ebook' && s.tabTextActive]}>eBooks</Text>
        </TouchableOpacity>
      </View>

      {/* Category pills */}
      <CategoryPills active={category} onSelect={setCategory} />

      {/* Book grid */}
      <FlatList
        data={filteredBooks}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={s.gridContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <BookCard
            book={item}
            onPress={() => item.type === 'audio' ? openAudioBook(item) : openEBook(item)}
            progress={
              item.type === 'audio'
                ? (audioProgress[item.id] ? { chapterIdx: audioProgress[item.id].chapterIdx } : undefined)
                : (readProgress[item.id] ? { chapterIdx: readProgress[item.id].chapterIdx } : undefined)
            }
          />
        )}
        ListEmptyComponent={
          <View style={s.emptyWrap}>
            <MaterialCommunityIcons name="bookshelf" size={48} color="#333" />
            <Text style={s.emptyText}>No books in this category</Text>
          </View>
        }
      />
    </View>
  );

  // ── Render: Audio Player ────────────────────────────────────────────────────

  const renderPlayer = () => {
    if (!selectedBook || !selectedBook.audioChapters) return null;
    const chapters = selectedBook.audioChapters;
    const currentChapter = chapters[currentChapterIdx] as AudioChapter | undefined;
    const progress = durationMs > 0 ? playbackMs / durationMs : 0;

    return (
      <View style={{ flex: 1 }}>
        {/* Nav */}
        <View style={[s.playerNav, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity onPress={closePlayer} style={s.backBtn}>
            <Ionicons name="chevron-down" size={28} color="#FFF" />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={s.playerNavEyebrow}>Now Playing</Text>
            <Text style={s.playerNavSub} numberOfLines={1}>{selectedBook.titleTelugu}</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowChapters(true)}
            style={s.backBtn}
          >
            <Ionicons name="list" size={22} color="#FFD700" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={s.playerScroll} showsVerticalScrollIndicator={false}>
          {/* Cover art */}
          <View style={s.coverContainer}>
            <Image
              source={{ uri: selectedBook.coverImage }}
              style={s.coverArt}
              contentFit="cover"
              transition={300}
            />
            <View style={s.coverGlow} />
          </View>

          {/* Book info */}
          <View style={s.playerInfoWrap}>
            <Text style={s.playerTitle}>{selectedBook.title}</Text>
            <Text style={s.playerAuthor}>{selectedBook.author.split('•')[0].trim()}</Text>
            {currentChapter && (
              <View style={s.chapterPill}>
                <Text style={s.chapterPillText}>Ch {currentChapter.number} · {currentChapter.title}</Text>
              </View>
            )}
          </View>

          {/* Seek bar */}
          <View style={s.seekWrap}>
            <Slider
              style={s.slider}
              value={isDragging ? sliderVal : progress}
              minimumValue={0}
              maximumValue={1}
              minimumTrackTintColor="#FFD700"
              maximumTrackTintColor="#333"
              thumbTintColor="#FFD700"
              onSlidingStart={(v) => { setIsDragging(true); setSliderVal(v); }}
              onValueChange={(v) => { setIsDragging(true); setSliderVal(v); }}
              onSlidingComplete={onSliderComplete}
            />
            <View style={s.timeRow}>
              <Text style={s.timeText}>{formatMs(isDragging ? sliderVal * durationMs : playbackMs)}</Text>
              <Text style={s.timeText}>{formatMs(durationMs)}</Text>
            </View>
          </View>

          {/* Controls */}
          <View style={s.controls}>
            <TouchableOpacity onPress={handlePrevChapter} style={s.controlBtn}>
              <Ionicons name="play-skip-back" size={26} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => seekRelative(-15000)} style={s.controlBtn}>
              <MaterialCommunityIcons name="rewind-15" size={28} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity onPress={togglePlayPause} style={s.playPauseBtn}>
              {isLoading ? (
                <ActivityIndicator size="large" color="#000" />
              ) : (
                <Ionicons name={isPlaying ? 'pause' : 'play'} size={34} color="#000" />
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => seekRelative(15000)} style={s.controlBtn}>
              <MaterialCommunityIcons name="fast-forward-15" size={28} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleNextChapter} style={s.controlBtn}>
              <Ionicons name="play-skip-forward" size={26} color="#FFF" />
            </TouchableOpacity>
          </View>

          {/* Speed */}
          <View style={s.speedRow}>
            <TouchableOpacity onPress={changeSpeed} style={s.speedBtn}>
              <Text style={s.speedBtnText}>{playbackSpeed}x</Text>
            </TouchableOpacity>
            <View style={s.chapterProgress}>
              <Text style={s.chapterProgressText}>
                Chapter {currentChapterIdx + 1} of {chapters.length}
              </Text>
            </View>
            {audioProgress[selectedBook.id] && (
              <View style={s.savedBadge}>
                <Ionicons name="bookmark" size={12} color="#FFD700" />
                <Text style={s.savedBadgeText}>Saved</Text>
              </View>
            )}
          </View>

          {/* Description */}
          <View style={s.descriptionWrap}>
            <Text style={s.descriptionTitle}>About this book</Text>
            <Text style={s.descriptionText}>{selectedBook.description}</Text>
          </View>
        </ScrollView>

        {/* Chapter list modal */}
        <Modal
          visible={showChapters}
          animationType="slide"
          transparent
          onRequestClose={() => setShowChapters(false)}
        >
          <View style={s.modalOverlay}>
            <View style={[s.chapterModal, { paddingBottom: insets.bottom + 16 }]}>
              <View style={s.chapterModalHeader}>
                <Text style={s.chapterModalTitle}>Chapters</Text>
                <TouchableOpacity onPress={() => setShowChapters(false)}>
                  <Ionicons name="close" size={24} color="#FFF" />
                </TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                {chapters.map((ch, idx) => {
                  const isActive = idx === currentChapterIdx;
                  return (
                    <TouchableOpacity
                      key={ch.id}
                      style={[s.chapterRow, isActive && s.chapterRowActive]}
                      onPress={async () => {
                        setShowChapters(false);
                        await loadChapter(selectedBook, idx, 0);
                      }}
                    >
                      <View style={[s.chapterNumCircle, isActive && s.chapterNumCircleActive]}>
                        {isActive && isPlaying ? (
                          <Ionicons name="volume-high" size={12} color="#000" />
                        ) : (
                          <Text style={[s.chapterNumText, isActive && { color: '#000' }]}>{ch.number}</Text>
                        )}
                      </View>
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={[s.chapterTitle, isActive && s.chapterTitleActive]} numberOfLines={2}>
                          {ch.title}
                        </Text>
                        <Text style={s.chapterDuration}>{ch.duration}</Text>
                      </View>
                      {isActive && (
                        <Ionicons name="musical-note" size={16} color="#FFD700" />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
    );
  };

  // ── Render: eBook Reader ────────────────────────────────────────────────────

  const renderReader = () => {
    if (!selectedBook || !selectedBook.textChapters) return null;
    const chapters = selectedBook.textChapters;
    const chapter = chapters[readerChapterIdx];

    return (
      <View style={{ flex: 1 }}>
        {/* Nav */}
        <View style={[s.readerNav, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity onPress={() => setView('library')} style={s.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={s.readerNavTitle} numberOfLines={1}>{selectedBook.title}</Text>
            <Text style={s.readerNavSub}>Ch {chapter.number} of {chapters.length}</Text>
          </View>
          <View style={s.fontSizeBtns}>
            <TouchableOpacity onPress={() => setFontSize((f) => Math.max(12, f - 2))} style={s.fontBtn}>
              <Text style={s.fontBtnText}>A-</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setFontSize((f) => Math.min(24, f + 2))} style={s.fontBtn}>
              <Text style={s.fontBtnTextLarge}>A+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Chapter nav pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.chapterPillsRow}
        >
          {chapters.map((ch, idx) => (
            <TouchableOpacity
              key={ch.id}
              style={[s.chapterNavPill, idx === readerChapterIdx && s.chapterNavPillActive]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setReaderChapterIdx(idx);
                saveReadProgress(selectedBook.id, idx);
              }}
            >
              <Text style={[s.chapterNavPillText, idx === readerChapterIdx && s.chapterNavPillTextActive]}>
                Ch {ch.number}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[s.readerContent, { paddingBottom: insets.bottom + 40 }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Chapter title */}
          <Text style={s.readerChapterTitle}>{chapter.title}</Text>
          <View style={s.readerDivider} />

          <Text style={s.highlightHint}>
            <Ionicons name="hand-left-outline" size={12} color="#555" /> Long-press any paragraph to highlight
          </Text>

          {/* Paragraphs */}
          {chapter.paragraphs.map((para, pIdx) => {
            const hlColor = bookHighlights[para.id];
            return (
              <TouchableOpacity
                key={para.id}
                activeOpacity={0.7}
                onLongPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  setHighlightPickerParagraph(para.id);
                }}
                style={[
                  s.paragraph,
                  hlColor ? { backgroundColor: hlColor, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 } : {},
                ]}
              >
                <Text style={[s.paragraphText, { fontSize }]}>{para.text}</Text>
                {hlColor && (
                  <View style={s.highlightDot}>
                    <View style={[s.highlightDotInner, { backgroundColor: hlColor.replace('0.35', '1') }]} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}

          {/* Chapter nav buttons */}
          <View style={s.chapterNavBtns}>
            <TouchableOpacity
              style={[s.chapterNavBtn, readerChapterIdx === 0 && s.chapterNavBtnDisabled]}
              onPress={() => {
                if (readerChapterIdx > 0) {
                  const next = readerChapterIdx - 1;
                  setReaderChapterIdx(next);
                  saveReadProgress(selectedBook.id, next);
                }
              }}
              disabled={readerChapterIdx === 0}
            >
              <Ionicons name="arrow-back" size={16} color={readerChapterIdx === 0 ? '#333' : '#FFD700'} />
              <Text style={[s.chapterNavBtnText, readerChapterIdx === 0 && { color: '#333' }]}>Previous</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.chapterNavBtn, readerChapterIdx === chapters.length - 1 && s.chapterNavBtnDisabled]}
              onPress={() => {
                if (readerChapterIdx < chapters.length - 1) {
                  const next = readerChapterIdx + 1;
                  setReaderChapterIdx(next);
                  saveReadProgress(selectedBook.id, next);
                }
              }}
              disabled={readerChapterIdx === chapters.length - 1}
            >
              <Text style={[s.chapterNavBtnText, readerChapterIdx === chapters.length - 1 && { color: '#333' }]}>Next</Text>
              <Ionicons name="arrow-forward" size={16} color={readerChapterIdx === chapters.length - 1 ? '#333' : '#FFD700'} />
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Highlight color picker */}
        <Modal
          visible={highlightPickerParagraph !== null}
          animationType="fade"
          transparent
          onRequestClose={() => setHighlightPickerParagraph(null)}
        >
          <TouchableOpacity
            style={s.pickerOverlay}
            activeOpacity={1}
            onPress={() => setHighlightPickerParagraph(null)}
          >
            <View style={s.pickerCard}>
              <Text style={s.pickerTitle}>Highlight Color</Text>
              <View style={s.pickerColors}>
                {HIGHLIGHT_COLORS.map((hc) => (
                  <TouchableOpacity
                    key={hc.label}
                    onPress={() => highlightPickerParagraph && setHighlightForParagraph(highlightPickerParagraph, hc.color)}
                    style={[
                      s.pickerColorBtn,
                      hc.color === 'transparent'
                        ? { borderWidth: 2, borderColor: '#444' }
                        : { backgroundColor: hc.color.replace('0.35', '0.9') },
                    ]}
                  >
                    {hc.color === 'transparent' && (
                      <Ionicons name="close" size={16} color="#666" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={s.pickerSub}>Tap a color to apply · Tap outside to cancel</Text>
            </View>
          </TouchableOpacity>
        </Modal>
      </View>
    );
  };

  // ── Root ────────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={s.root} edges={[]}>
      {view === 'library' && renderLibrary()}
      {view === 'player' && renderPlayer()}
      {view === 'reader' && renderReader()}
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  // ─ Header ─
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerEyebrow: { color: '#666', fontSize: 11, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
  headerTitle: { color: '#FFD700', fontSize: 26, fontWeight: '900', marginTop: 2 },
  headerRight: { alignItems: 'flex-end', gap: 8 },
  bookCountBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#1A1A1A', borderRadius: 12,
    paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: '#2A2A2A',
  },
  bookCountText: { color: '#FFD700', fontSize: 11, fontWeight: '600' },
  // ─ Tab Bar ─
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 14,
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, borderRadius: 9,
  },
  tabActive: { backgroundColor: '#FFD700' },
  tabText: { color: '#FFD700', fontSize: 13, fontWeight: '700' },
  tabTextActive: { color: '#000' },
  // ─ Pills ─
  pillsRow: {
    paddingHorizontal: 20, paddingBottom: 16, gap: 8, flexDirection: 'row',
  },
  pill: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 20, backgroundColor: '#1A1A1A',
    borderWidth: 1, borderColor: '#2A2A2A',
  },
  pillActive: { backgroundColor: '#FFD700', borderColor: '#FFD700' },
  pillText: { color: '#888', fontSize: 12, fontWeight: '600' },
  pillTextActive: { color: '#000' },
  // ─ Grid ─
  gridContent: {
    paddingHorizontal: 12, paddingBottom: 32,
  },
  bookCard: {
    flex: 1, margin: 8, maxWidth: (SW - 40) / 2,
  },
  bookCoverWrap: {
    width: '100%', aspectRatio: 0.72,
    borderRadius: 12, overflow: 'hidden',
    backgroundColor: '#1A1A1A',
  },
  bookCover: { width: '100%', height: '100%' },
  bookCoverOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  bookTypeBadge: {
    position: 'absolute', top: 8, left: 8,
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8,
  },
  bookTypeBadgeText: { color: '#FFD700', fontSize: 9, fontWeight: '700' },
  resumeBadge: {
    position: 'absolute', bottom: 8, right: 8,
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: 'rgba(255,215,0,0.85)',
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8,
  },
  resumeText: { color: '#000', fontSize: 9, fontWeight: '700' },
  bookTitle: { color: '#FFF', fontSize: 13, fontWeight: '700', marginTop: 10, lineHeight: 18 },
  bookAuthorSmall: { color: '#777', fontSize: 11, marginTop: 3 },
  bookMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6, flexWrap: 'wrap' },
  catBadge: {
    backgroundColor: 'rgba(255,215,0,0.12)',
    paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6,
  },
  catBadgeText: { color: '#FFD700', fontSize: 9, fontWeight: '700' },
  chCountText: { color: '#555', fontSize: 10 },
  // ─ Empty ─
  emptyWrap: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { color: '#444', fontSize: 15 },
  // ─ Player ─
  playerNav: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingBottom: 12,
  },
  backBtn: {
    width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
  },
  playerNavEyebrow: { color: '#888', fontSize: 10, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
  playerNavSub: { color: '#FFF', fontSize: 13, fontWeight: '600', marginTop: 1 },
  playerScroll: { paddingHorizontal: 24, paddingBottom: 40 },
  coverContainer: {
    width: SW - 80, height: SW - 80,
    alignSelf: 'center', borderRadius: 20, overflow: 'hidden',
    marginBottom: 28, shadowColor: '#FFD700', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 20, elevation: 12,
  },
  coverArt: { width: '100%', height: '100%' },
  coverGlow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255,215,0,0.2)',
  },
  playerInfoWrap: { alignItems: 'center', marginBottom: 24 },
  playerTitle: { color: '#FFF', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  playerAuthor: { color: '#888', fontSize: 14, marginTop: 6 },
  chapterPill: {
    marginTop: 10, backgroundColor: '#1A1A1A',
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
    borderWidth: 1, borderColor: '#2A2A2A',
  },
  chapterPillText: { color: '#FFD700', fontSize: 11, fontWeight: '600' },
  // ─ Seek ─
  seekWrap: { marginBottom: 20 },
  slider: { width: '100%', height: 40 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -4 },
  timeText: { color: '#666', fontSize: 12 },
  // ─ Controls ─
  controls: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 16, marginBottom: 24,
  },
  controlBtn: { padding: 10 },
  playPauseBtn: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: '#FFD700', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#FFD700', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5, shadowRadius: 12, elevation: 8,
  },
  speedRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 28,
  },
  speedBtn: {
    backgroundColor: '#1A1A1A', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 1, borderColor: '#2A2A2A',
  },
  speedBtnText: { color: '#FFD700', fontSize: 13, fontWeight: '700' },
  chapterProgress: {},
  chapterProgressText: { color: '#666', fontSize: 12 },
  savedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(255,215,0,0.1)',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10,
  },
  savedBadgeText: { color: '#FFD700', fontSize: 11, fontWeight: '600' },
  descriptionWrap: {
    backgroundColor: '#111', borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: '#1E1E1E',
  },
  descriptionTitle: { color: '#FFD700', fontSize: 12, fontWeight: '700', marginBottom: 8, letterSpacing: 0.5 },
  descriptionText: { color: '#888', fontSize: 13, lineHeight: 20 },
  // ─ Chapter Modal ─
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  chapterModal: {
    backgroundColor: '#111', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: SH * 0.72, paddingTop: 20, paddingHorizontal: 16,
  },
  chapterModalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 16,
  },
  chapterModalTitle: { color: '#FFF', fontSize: 18, fontWeight: '800' },
  chapterRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#1A1A1A',
  },
  chapterRowActive: { backgroundColor: 'rgba(255,215,0,0.06)', marginHorizontal: -16, paddingHorizontal: 16, borderRadius: 10 },
  chapterNumCircle: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#1A1A1A', alignItems: 'center', justifyContent: 'center',
  },
  chapterNumCircleActive: { backgroundColor: '#FFD700' },
  chapterNumText: { color: '#666', fontSize: 11, fontWeight: '700' },
  chapterTitle: { color: '#CCC', fontSize: 13, fontWeight: '600', lineHeight: 18 },
  chapterTitleActive: { color: '#FFD700' },
  chapterDuration: { color: '#555', fontSize: 11, marginTop: 2 },
  // ─ Reader ─
  readerNav: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: '#1A1A1A',
  },
  readerNavTitle: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  readerNavSub: { color: '#666', fontSize: 11, marginTop: 2 },
  fontSizeBtns: { flexDirection: 'row', gap: 4 },
  fontBtn: {
    backgroundColor: '#1A1A1A', borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 5,
    alignItems: 'center', justifyContent: 'center',
  },
  fontBtnText: { color: '#AAA', fontSize: 12, fontWeight: '700' },
  fontBtnTextLarge: { color: '#FFD700', fontSize: 14, fontWeight: '700' },
  chapterPillsRow: {
    paddingHorizontal: 16, paddingVertical: 10, gap: 8, flexDirection: 'row',
  },
  chapterNavPill: {
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 16, backgroundColor: '#1A1A1A',
    borderWidth: 1, borderColor: '#2A2A2A',
  },
  chapterNavPillActive: { backgroundColor: '#FFD700', borderColor: '#FFD700' },
  chapterNavPillText: { color: '#888', fontSize: 12, fontWeight: '600' },
  chapterNavPillTextActive: { color: '#000' },
  readerContent: { paddingHorizontal: 20, paddingTop: 8 },
  readerChapterTitle: {
    color: '#FFD700', fontSize: 20, fontWeight: '800',
    lineHeight: 28, marginBottom: 12,
  },
  readerDivider: {
    height: 1, backgroundColor: '#1E1E1E', marginBottom: 16,
  },
  highlightHint: { color: '#444', fontSize: 11, marginBottom: 20, fontStyle: 'italic' },
  paragraph: {
    marginBottom: 18, position: 'relative',
  },
  paragraphText: {
    color: '#CCCCCC', lineHeight: 28, fontWeight: '400',
  },
  highlightDot: {
    position: 'absolute', top: 2, right: -4,
  },
  highlightDotInner: {
    width: 8, height: 8, borderRadius: 4,
  },
  chapterNavBtns: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginTop: 24, gap: 12,
  },
  chapterNavBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 14, borderRadius: 12,
    backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#2A2A2A',
  },
  chapterNavBtnDisabled: { opacity: 0.35 },
  chapterNavBtnText: { color: '#FFD700', fontSize: 13, fontWeight: '700' },
  // ─ Highlight Picker ─
  pickerOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center', justifyContent: 'center',
  },
  pickerCard: {
    backgroundColor: '#171717', borderRadius: 20, padding: 24,
    alignItems: 'center', width: SW - 60,
    borderWidth: 1, borderColor: '#2A2A2A',
  },
  pickerTitle: { color: '#FFF', fontSize: 16, fontWeight: '800', marginBottom: 20 },
  pickerColors: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  pickerColorBtn: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
  pickerSub: { color: '#555', fontSize: 11, textAlign: 'center' },
});
