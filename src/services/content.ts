import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppContent } from '../types/index';
import { fallbackContent } from '../data/fallback';

const CACHE_KEY = 'sankalp_content_v2';
const CACHE_VERSION_KEY = 'sankalp_content_version_v2';
const CONTENT_URL = 'https://manikumarreddy06.github.io/telugu-bhakti-assets/content.json';

export async function loadContent(): Promise<AppContent> {
  let cachedContent: AppContent | null = null;
  let cachedVersion = 0;

  try {
    const cachedStr = await AsyncStorage.getItem(CACHE_KEY);
    const cachedVersionStr = await AsyncStorage.getItem(CACHE_VERSION_KEY);
    cachedVersion = parseInt(cachedVersionStr ?? '0');
    cachedContent = cachedStr ? JSON.parse(cachedStr) as AppContent : null;
  } catch {
    // ignore
  }

  // If cache exists return it IMMEDIATELY
  // Fetch fresh in background silently
  if (cachedContent && cachedContent.images.length > 0) {
    // Background refresh
    fetch(CONTENT_URL)
      .then(r => r.json())
      .then(async (fresh: AppContent) => {
        if (fresh.version > cachedVersion) {
          await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(fresh));
          await AsyncStorage.setItem(CACHE_VERSION_KEY, fresh.version.toString());
        }
      })
      .catch(() => {});

    return cachedContent;
  }

  // No cache — fetch fresh and wait
  try {
    const response = await fetch(CONTENT_URL);
    const fresh = await response.json() as AppContent;
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(fresh));
    await AsyncStorage.setItem(CACHE_VERSION_KEY, fresh.version.toString());
    return fresh;
  } catch {
    return fallbackContent;
  }
}