import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppContent } from '../types/index';
import { fallbackContent } from '../data/fallback';

const CACHE_KEY = 'bhakti_content_v1';
const CACHE_VERSION_KEY = 'bhakti_content_version';
const CONTENT_URL = 'https://manikumarreddy06.github.io/telugu-bhakti-assets/content.json';

export async function loadContent(): Promise<AppContent> {

  // STEP 1: Load cached content
  let cachedContent: AppContent | null = null;
  let cachedVersion = 0;
  try {
    const cachedStr = await AsyncStorage.getItem(CACHE_KEY);
    const cachedVersionStr = await AsyncStorage.getItem(CACHE_VERSION_KEY);
    cachedVersion = parseInt(cachedVersionStr ?? '0');
    cachedContent = cachedStr ? JSON.parse(cachedStr) as AppContent : null;
    if (cachedContent) {
      console.log('✓ Cache found - version:', cachedVersion);
    } else {
      console.log('✗ No cache found');
    }
  } catch (e) {
    console.log('✗ Cache read failed');
  }

  // STEP 2: Fetch content.json from GitHub Pages
  try {
    console.log('→ Fetching content.json from GitHub Pages...');
    const response = await fetch(CONTENT_URL);
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }
    const freshContent = await response.json() as AppContent;
    console.log('✓ Loaded from GitHub Pages successfully');
    console.log('✓ Version:', freshContent.version);
    console.log('✓ Images:', freshContent.images.length);
    console.log('✓ Quotes:', freshContent.quotes.length);
    console.log('✓ First image URL:', freshContent.images[0]?.url);

    if (freshContent.version > cachedVersion) {
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(freshContent));
      await AsyncStorage.setItem(CACHE_VERSION_KEY, freshContent.version.toString());
      console.log('✓ Cache updated to version:', freshContent.version);
    } else {
      console.log('→ Cache already up to date');
    }

    return freshContent;

  } catch (e) {
    console.log('✗ GitHub Pages fetch failed:', e);
  }

  // STEP 3: Return cache if fetch failed
  if (cachedContent !== null) {
    console.log('→ Using cached content');
    return cachedContent;
  }

  // STEP 4: Return fallback if everything failed
  console.log('→ Using fallback content');
  return fallbackContent;
}