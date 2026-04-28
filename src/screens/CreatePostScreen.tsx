import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as ImagePicker from 'expo-image-picker';
import { slokas, defaultSloka, Sloka } from '../data/slokas';

import { MaterialCommunityIcons } from '@expo/vector-icons';

interface CreatePostScreenProps {
  onBack?: () => void;
  initialSong?: {
    title: string;
    titleEn: string;
    subtitle: string;
  };
  initialImage?: string;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

type Template = 'classic' | 'minimal' | 'dark';

const TEMPLATE_CONFIG = {
  classic: {
    bg: 'https://images.unsplash.com/photo-1610041321327-b7949b3cce5e?w=1080',
    textColor: '#FFFFFF',
    highlightColor: '#FF6A00',
    overlay: 'rgba(0,0,0,0.2)',
    bar: 'rgba(0,0,0,0.7)',
    border: '#FFD700',
  },
  minimal: {
    bg: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1080',
    textColor: '#1a1a1a',
    highlightColor: '#FF6A00',
    overlay: 'rgba(255,255,255,0.1)',
    bar: 'rgba(255,255,255,0.9)',
    border: '#333',
  },
  dark: {
    bg: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1080',
    textColor: '#FFFFFF',
    highlightColor: '#FFD700',
    overlay: 'rgba(0,0,0,0.5)',
    bar: 'rgba(0,0,0,0.85)',
    border: '#666',
  },
};

const TEMPLATES: { id: Template; name: string }[] = [
  { id: 'classic', name: 'Classic' },
  { id: 'minimal', name: 'Minimal' },
  { id: 'dark', name: 'Dark' },
];

const CATEGORIES = ['All', 'Krishna', 'Shiva', 'Rama', 'Hanuman'];

export default function CreatePostScreen({ 
  onBack, 
  initialSong, 
  initialImage 
}: CreatePostScreenProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<Template>('classic');
  const [selectedSloka, setSelectedSloka] = useState<Sloka>(defaultSloka);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [userName, setUserName] = useState('Your Name');
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSlokaSelector, setShowSlokaSelector] = useState(false);
  
  const previewRef = useRef<View>(null);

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
    if (isGenerating) return;
    
    console.log('Ad trigger placeholder');
    
    setIsGenerating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 400));
      
      const uri = await captureRef(previewRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
        width: 1080,
        height: 1920,
      });
      
      await Sharing.shareAsync(uri);
    } catch (error) {
      Alert.alert('Error', String(error));
    } finally {
      setIsGenerating(false);
    }
  };

  const renderPreview = () => {
    const t = TEMPLATE_CONFIG[selectedTemplate];

    return (
      <View
        ref={previewRef}
        collapsable={false}
        style={styles.previewCard}
      >
        <Image
          source={{ uri: initialImage || t.bg }}
          style={StyleSheet.absoluteFillObject}
          contentFit="cover"
          cachePolicy="memory-disk"
        />

        {/* Overlay */}
        <View style={[StyleSheet.absoluteFillObject, { backgroundColor: t.overlay }]} />

        {/* Bottom Gradient (simulated with semi-transparent view) */}
        <View style={styles.bottomGradient} />

        <View style={styles.cardContentContainer}>
          {/* Quote and God Name */}
          <View style={styles.quoteSection}>
            {selectedSloka.lines.slice(0, 3).map((line, i) => (
              <Text key={i} style={styles.quoteText}>
                {line}
              </Text>
            ))}
            <Text style={styles.godNameText}>
              {selectedSloka.title ? selectedSloka.title.toUpperCase() : 'DIVINE'}
            </Text>
          </View>

          {/* User Profile Bar */}
          <View style={styles.userOverlayBar}>
            <View style={styles.profileImageContainer}>
              {userPhoto ? (
                <Image source={{ uri: userPhoto }} style={styles.profileImage} />
              ) : (
                <Text style={styles.profileImagePlaceholder}>+</Text>
              )}
            </View>
            <View style={styles.userInfoContainer}>
              <Text style={styles.userNameText} numberOfLines={1}>{userName}</Text>
              <Text style={styles.subtitleText}>Jai Shri Krishna 🙏</Text>
            </View>
          </View>

          {/* Music Overlay (New) */}
          {initialSong && (
            <View style={styles.musicOverlay}>
              <MaterialCommunityIcons name="music-note" size={16} color="#FFF" />
              <View style={styles.musicInfo}>
                <Text style={styles.musicTitle} numberOfLines={1}>{initialSong.title}</Text>
                <Text style={styles.musicSubtitle} numberOfLines={1}>{initialSong.titleEn}</Text>
              </View>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {onBack && (
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.headerText}>Create Post</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* 1. Preview Section */}
        <View style={styles.previewSection}>
          {renderPreview()}
        </View>

        {/* 2. Swipe Indicator (UI Only) */}
        <View style={styles.swipeIndicatorContainer}>
          <Text style={styles.swipeIndicatorText}>Swipe to explore</Text>
          <View style={styles.dotsContainer}>
            <View style={[styles.dot, styles.activeDot]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>
        </View>

        {/* 3. Category Chips */}
        <View style={styles.categorySection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
            contentContainerStyle={styles.categoryContainer}
          >
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryChip,
                  selectedCategory === cat && styles.categoryChipSelected,
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    selectedCategory === cat && styles.categoryChipTextSelected,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* 4. Templates Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Choose Template</Text>
        </View>
        <View style={styles.templateSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.templateScroll}
            contentContainerStyle={styles.templateContainer}
          >
            {TEMPLATES.map((template) => {
              const isSelected = selectedTemplate === template.id;
              const config = TEMPLATE_CONFIG[template.id];
              return (
                <TouchableOpacity
                  key={template.id}
                  style={[
                    styles.templateCard,
                    isSelected && styles.templateCardSelected,
                  ]}
                  onPress={() => setSelectedTemplate(template.id)}
                >
                  <View style={styles.templatePreview}>
                    <Image
                      source={{ uri: config.bg }}
                      style={StyleSheet.absoluteFillObject}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                    />
                    <View style={[StyleSheet.absoluteFillObject, { backgroundColor: config.overlay }]} />
                    {isSelected && (
                      <View style={styles.checkIcon}>
                        <MaterialCommunityIcons name="check-circle" size={16} color="#FFD700" />
                      </View>
                    )}
                  </View>
                  <Text style={[styles.templateName, isSelected && styles.templateNameSelected]}>{template.name}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Select Quote Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Quote</Text>
          <TouchableOpacity
            style={styles.slokaSelector}
            onPress={() => setShowSlokaSelector(!showSlokaSelector)}
          >
            <Text style={styles.slokaSelectorText}>
              {selectedSloka.lines.slice(0, 2).join(' ')}...
            </Text>
            <Text style={styles.chevron}>▼</Text>
          </TouchableOpacity>
          
          {showSlokaSelector && (
            <View style={styles.slokaDropdown}>
              {slokas.map((sloka) => (
                <TouchableOpacity
                  key={sloka.id}
                  style={[
                    styles.slokaOption,
                    selectedSloka.id === sloka.id && styles.slokaOptionSelected,
                  ]}
                  onPress={() => {
                    setSelectedSloka(sloka);
                    setShowSlokaSelector(false);
                  }}
                >
                  <Text style={styles.slokaOptionText}>
                    {sloka.lines.slice(0, 2).join(' ')}...
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* 5. Personalization Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personalize Your Post</Text>
          
          <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
            <Text style={styles.photoButtonText}>
              {userPhoto ? '✓ Photo Added' : '+ Add Photo'}
            </Text>
          </TouchableOpacity>

          <TextInput
            style={styles.nameInput}
            placeholder="Your Name"
            placeholderTextColor="#888"
            value={userName}
            onChangeText={setUserName}
            maxLength={20}
          />
        </View>
      </ScrollView>

      {/* 6. Generate Button */}
      <View style={styles.ctaContainer}>
        <TouchableOpacity
          style={[styles.ctaButton, isGenerating && styles.ctaButtonDisabled]}
          onPress={handleGenerateAndShare}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <ActivityIndicator size="small" color="#000" />
          ) : (
            <Text style={styles.ctaButtonText}>✨ Generate & Share</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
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
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  backButtonText: {
    color: '#FFD700',
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerText: {
    color: '#FFD700',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  scrollView: {
    flex: 1,
  },
  
  /* 1. Preview Card Styles */
  previewSection: {
    height: SCREEN_HEIGHT * 0.65,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  previewCard: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '45%',
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  cardContentContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 20,
  },
  quoteSection: {
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  quoteText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 34,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    marginBottom: 4,
  },
  godNameText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 3,
    marginTop: 8,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  userOverlayBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    marginHorizontal: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
  },
  profileImageContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  profileImagePlaceholder: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: 'bold',
  },
  userInfoContainer: {
    flex: 1,
  },
  userNameText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  subtitleText: {
    color: '#E0E0E0',
    fontSize: 12,
  },
  musicOverlay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    marginHorizontal: 16,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  musicInfo: {
    marginLeft: 8,
  },
  musicTitle: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  musicSubtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
  },

  /* 2. Swipe Indicator */
  swipeIndicatorContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  swipeIndicatorText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  activeDot: {
    backgroundColor: '#FFD700',
    width: 18,
  },

  /* 3. Category Chips */
  categorySection: {
    marginBottom: 24,
  },
  categoryScroll: {
    flexDirection: 'row',
  },
  categoryContainer: {
    gap: 12,
    paddingHorizontal: 16,
  },
  categoryChip: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFD700',
    backgroundColor: 'transparent',
  },
  categoryChipSelected: {
    backgroundColor: '#FFD700',
  },
  categoryChipText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '600',
  },
  categoryChipTextSelected: {
    color: '#000',
  },

  /* 4 & 5. Common Section Styles */
  sectionHeader: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    opacity: 0.9,
    marginBottom: 12,
  },

  /* Templates */
  templateSection: {
    marginBottom: 24,
  },
  templateScroll: {
    flexDirection: 'row',
  },
  templateContainer: {
    gap: 12,
    paddingHorizontal: 16,
  },
  templateCard: {
    width: 90,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#333',
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
  },
  templateCardSelected: {
    borderColor: '#FFD700',
  },
  templatePreview: {
    height: 60,
  },
  templateName: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 6,
  },
  templateNameSelected: {
    color: '#FFD700',
  },
  checkIcon: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 10,
  },

  /* Sloka Selector */
  slokaSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#333',
  },
  slokaSelectorText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  chevron: {
    color: '#FFD700',
    fontSize: 12,
  },
  slokaDropdown: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  slokaOption: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  slokaOptionSelected: {
    backgroundColor: 'rgba(255,215,0,0.1)',
  },
  slokaOptionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },

  /* Personalization */
  photoButton: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 12,
  },
  photoButtonText: {
    color: '#FFD700',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  nameInput: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#333',
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },

  /* 6. CTA Button */
  ctaContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    paddingTop: 8,
    backgroundColor: '#000',
  },
  ctaButton: {
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaButtonDisabled: {
    opacity: 0.7,
  },
  ctaButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
