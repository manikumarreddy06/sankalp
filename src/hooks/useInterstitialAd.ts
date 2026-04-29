import { useEffect, useRef, useState } from 'react';

const adUnitId = __DEV__
  ? 'ca-app-pub-3940256099942544/1033173712'
  : 'ca-app-pub-3859841618293423/7182362380';

export default function useInterstitialAd() {
  const interstitialRef = useRef<any>(null);
  const [loaded, setLoaded] = useState(false);
  const actionRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let unsubscribeLoaded: (() => void) | undefined;
    let unsubscribeClosed: (() => void) | undefined;
    let unsubscribeError: (() => void) | undefined;

    try {
      const {
        InterstitialAd,
        AdEventType,
      } = require('react-native-google-mobile-ads');

      const ad = InterstitialAd.createForAdRequest(adUnitId);
      interstitialRef.current = ad;

      unsubscribeLoaded = ad.addAdEventListener(
        AdEventType.LOADED,
        () => {
          setLoaded(true);
        }
      );

      unsubscribeClosed = ad.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          setLoaded(false);

          if (actionRef.current) {
            actionRef.current();
            actionRef.current = null;
          }

          ad.load();
        }
      );

      unsubscribeError = ad.addAdEventListener(
        AdEventType.ERROR,
        () => {
          setLoaded(false);

          if (actionRef.current) {
            actionRef.current();
            actionRef.current = null;
          }
        }
      );

      ad.load();
    } catch (e) {
      console.warn('Ads not available in this environment:', e);
    }

    return () => {
      try {
        unsubscribeLoaded?.();
        unsubscribeClosed?.();
        unsubscribeError?.();
      } catch {}
    };
  }, []);

  const showAdThenExecute = (callback: () => void) => {
    try {
      if (loaded && interstitialRef.current) {
        actionRef.current = callback;
        interstitialRef.current.show();
      } else {
        callback();
      }
    } catch (e) {
      console.warn('Error showing ad:', e);
      callback();
    }
  };

  return { showAdThenExecute };
}
