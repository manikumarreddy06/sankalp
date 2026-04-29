export function initAds() {
  try {
    const mobileAds = require('react-native-google-mobile-ads').default;
    mobileAds().initialize().catch((e: any) => {
      console.warn('Ads initialization failed:', e);
    });
  } catch (e) {
    console.warn('Ads not available in this environment:', e);
  }
}
