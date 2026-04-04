import { useEffect, useRef, useState } from 'react';
import { InterstitialAd, AdEventType, TestIds } from 'react-native-google-mobile-ads';

const INTERSTITIAL_ID = __DEV__
  ? TestIds.INTERSTITIAL
  : 'ca-app-pub-3859841618293423/7182362380';

export default function useInterstitialAd() {
  const interstitialRef = useRef<InterstitialAd | null>(null);
  const [loaded, setLoaded] = useState(false);

  const loadAd = () => {
    try {
      const interstitial = InterstitialAd.createForAdRequest(INTERSTITIAL_ID);
      interstitialRef.current = interstitial;

      const unsubscribeLoaded = interstitial.addAdEventListener(
        AdEventType.LOADED,
        () => {
          console.log('✓ Interstitial ad loaded');
          setLoaded(true);
        }
      );

      const unsubscribeClosed = interstitial.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          console.log('✓ Interstitial ad closed');
          setLoaded(false);
          loadAd();
        }
      );

      const unsubscribeError = interstitial.addAdEventListener(
        AdEventType.ERROR,
        (error) => {
          console.log('✗ Interstitial ad error:', error);
          setLoaded(false);
          setTimeout(() => {
            console.log('→ Retrying ad load...');
            loadAd();
          }, 30000);
        }
      );

      interstitial.load();

      return () => {
        unsubscribeLoaded();
        unsubscribeClosed();
        unsubscribeError();
      };
    } catch (e) {
      console.log('✗ Failed to create interstitial:', e);
      setTimeout(() => loadAd(), 30000);
    }
  };

  useEffect(() => {
    const cleanup = loadAd();
    return () => {
      cleanup?.();
    };
  }, []);

  const showAdThenExecute = (callback: () => void) => {
    const interstitial = interstitialRef.current;

    if (loaded && interstitial) {
      console.log('→ Showing interstitial ad...');
      
      const unsubscribeClosed = interstitial.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          console.log('✓ Ad closed, executing callback');
          callback();
          unsubscribeClosed();
        }
      );

      interstitial.show();
    } else {
      console.log('→ Ad not loaded, executing callback immediately');
      callback();
    }
  };

  return { showAdThenExecute };
}
