import { useEffect, useRef, useState } from 'react';
import {
  AdEventType,
  InterstitialAd,
} from 'react-native-google-mobile-ads';

const INTERSTITIAL_ID = 'ca-app-pub-3859841618293423/7182362380';

export default function useInterstitialAd(): {
  showAdThenExecute: (callback: () => void) => void;
} {
  const [adLoaded, setAdLoaded] = useState(false);
  const adRef = useRef<InterstitialAd | null>(null);
  const callbackRef = useRef<(() => void) | null>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function loadAd(): void {
    const ad = InterstitialAd.createForAdRequest(INTERSTITIAL_ID, {
      requestNonPersonalizedAdsOnly: true,
    });

    ad.addAdEventListener(AdEventType.LOADED, () => {
      setAdLoaded(true);
    });

    ad.addAdEventListener(AdEventType.ERROR, () => {
      setAdLoaded(false);

      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
      }
      retryTimerRef.current = setTimeout(() => {
        loadAd();
      }, 30000);
    });

    ad.addAdEventListener(AdEventType.CLOSED, () => {
      setAdLoaded(false);

      if (callbackRef.current) {
        callbackRef.current();
        callbackRef.current = null;
      }

      loadAd();
    });

    adRef.current = ad;
    ad.load();
  }

  useEffect(() => {
    loadAd();

    return () => {
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
      }
    };
  }, []);

  const showAdThenExecute = (callback: () => void): void => {
    if (adLoaded && adRef.current) {
      callbackRef.current = callback;

      try {
        adRef.current.show();
      } catch {
        callback();
      }
    } else {
      callback();
    }
  };

  return {
    showAdThenExecute,
  };
}