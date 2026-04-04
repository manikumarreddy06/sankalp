import React, { useRef, useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, Alert
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import StatusCard from './src/components/StatusCard';
import useContent from './src/hooks/useContent';
import useInterstitialAd from './src/hooks/useInterstitialAd';
import { captureRef } from 'react-native-view-shot';
import { shareAsync, isAvailableAsync } from 'expo-sharing';
import { setupDailyNotification } from './src/services/notifications';
import { initAds } from './src/services/ads';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const viewShotRef = useRef<any>(null);
  const [isSharing, setIsSharing] = useState(false);

  const { card, loading, error, generateNewCard, festivalToday } = useContent();
  const { showAdThenExecute } = useInterstitialAd();

  useEffect(() => {
    setupDailyNotification();
    initAds();
  }, []);

  function handleShare(): void {
    if (isSharing) return;

    showAdThenExecute(async () => {
      setIsSharing(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 400));
        const uri = await captureRef(viewShotRef, {
          format: 'jpg',
          quality: 0.95,
        });
        const available = await isAvailableAsync();
        if (available) {
          await shareAsync(uri, {
            mimeType: 'image/jpeg',
            dialogTitle: 'మీ భక్తి స్టేటస్ షేర్ చేయండి',
          });
        } else {
          Alert.alert(
            'షేర్ చేయడం సాధ్యం కాలేదు',
            'మీ పరికరం షేర్ ని సపోర్ట్ చేయడం లేదు'
          );
        }
      } catch (error) {
        Alert.alert('Error', 'షేర్ చేయడం విఫలమైంది. మళ్ళీ ప్రయత్నించండి.');
      } finally {
        setIsSharing(false);
      }
    });
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerLeftText}>తెలుగు భక్తి స్టేటస్</Text>
          <Text style={styles.headerRightText}>Panchang Daily</Text>
        </View>

        {/* FESTIVAL BANNER */}
        {festivalToday !== null && (
          <View style={styles.festivalBanner}>
            <Text style={styles.festivalBannerText}>
              🎉 ఈరోజు {festivalToday} — ప్రత్యేక కార్డ్ చూడండి!
            </Text>
          </View>
        )}

        {/* CARD AREA */}
        <View style={styles.cardArea}>
          {loading ? (
            <>
              <ActivityIndicator size="large" color="#FFD700" />
              <Text style={styles.loadingText}>లోడ్ అవుతోంది...</Text>
            </>
          ) : (
            card && <StatusCard ref={viewShotRef} card={card} />
          )}

          {error !== null && !loading && (
            <Text style={styles.errorText}>{error}</Text>
          )}
        </View>

        {/* BUTTONS */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.generateButton}
            onPress={generateNewCard}
            disabled={loading}
            activeOpacity={0.7}
          >
            <Text style={styles.generateButtonText}>🔄 కొత్త కార్డ్</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.shareButton, (loading || isSharing || !card) && styles.shareButtonDisabled]}
            onPress={handleShare}
            disabled={loading || isSharing || !card}
            activeOpacity={0.7}
          >
            {isSharing ? (
              <ActivityIndicator color="#000" size="small" />
            ) : (
              <Text style={styles.shareButtonText}>📤 షేర్ చేయండి</Text>
            )}
          </TouchableOpacity>
        </View>

      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeftText: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: '600',
  },
  headerRightText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
  },
  festivalBanner: {
    backgroundColor: 'rgba(255,215,0,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.3)',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginBottom: 8,
    alignItems: 'center',
  },
  festivalBannerText: {
    color: '#FFD700',
    fontSize: 13,
    textAlign: 'center',
  },
  cardArea: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  loadingText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
  },
  errorText: {
    color: 'rgba(255,100,100,0.7)',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
  },
  buttonContainer: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    paddingTop: 16,
    gap: 12,
  },
  generateButton: {
    width: '100%',
    height: 52,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  shareButton: {
    width: '100%',
    height: 52,
    backgroundColor: '#FFD700',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareButtonDisabled: {
    backgroundColor: 'rgba(255,215,0,0.5)',
  },
  shareButtonText: {
    color: '#000000',
    fontSize: 17,
    fontWeight: '700',
  },
});