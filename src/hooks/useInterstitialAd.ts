import { useEffect, useRef, useState } from 'react';
import {
  InterstitialAd,
  AdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

const adUnitId = __DEV__
  ? TestIds.INTERSTITIAL
  : 'ca-app-pub-3859841618293423/7182362380';

export default function useInterstitialAd() {
  const interstitial = useRef(
    InterstitialAd.createForAdRequest(adUnitId)
  );

  const [loaded, setLoaded] = useState(false);
  const actionRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const ad = interstitial.current;

    const unsubscribeLoaded = ad.addAdEventListener(
      AdEventType.LOADED,
      () => {
        console.log('✅ Ad Loaded');
        setLoaded(true);
      }
    );

    const unsubscribeClosed = ad.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        console.log('🎯 Ad Closed → executing action');

        setLoaded(false);

        // 🔥 execute after ad closes
        if (actionRef.current) {
          actionRef.current();
          actionRef.current = null;
        }

        ad.load(); // preload next ad
      }
    );

    const unsubscribeError = ad.addAdEventListener(
      AdEventType.ERROR,
      (error) => {
        console.log('❌ Ad Error:', error);
        setLoaded(false);

        // fallback → execute action
        if (actionRef.current) {
          actionRef.current();
          actionRef.current = null;
        }
      }
    );

    // 🔥 preload
    ad.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeClosed();
      unsubscribeError();
    };
  }, []);

  const showAdThenExecute = (callback: () => void) => {
    if (loaded) {
      console.log('🚀 Showing Ad');
      actionRef.current = callback;
      interstitial.current.show();
    } else {
      console.log('⚠️ Ad not ready → direct execution');
      callback();
    }
  };

  return { showAdThenExecute };
}