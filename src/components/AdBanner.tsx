import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { bannerUnitId } from '../lib/ads';

// Adaptive banner that disappears completely when there is no internet / no ad,
// so the offline game never shows an empty box. It retries every minute.
export default function AdBanner() {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!failed) return;
    const t = setTimeout(() => { setFailed(false); setAttempt((a) => a + 1); }, 60000);
    return () => clearTimeout(t);
  }, [failed]);

  if (failed) return null;
  return (
    <View style={{ width: '100%', alignItems: 'center', marginTop: 4 }}>
      <BannerAd
        key={attempt}
        unitId={bannerUnitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdFailedToLoad={() => setFailed(true)}
      />
    </View>
  );
}
