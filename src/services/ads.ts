import { MobileAds } from 'react-native-google-mobile-ads';

export async function initAds(): Promise<void> {
  try {
    await MobileAds().initialize();
    console.log('AdMob initialized');
  } catch (e) {
    console.log('AdMob init failed:', e);
  }
}
