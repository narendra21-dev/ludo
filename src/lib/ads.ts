import mobileAds, { MaxAdContentRating, TestIds } from 'react-native-google-mobile-ads';

// Your AdMob IDs (the App ID is also set in app.json -> react-native-google-mobile-ads plugin)
export const ADMOB_APP_ID = 'ca-app-pub-1465597369987922~8152563896';
export const BANNER_UNIT_ID = 'ca-app-pub-1465597369987922/4213318885';

// ⚠️ NEVER click your OWN live ads - AdMob can suspend the account for it.
// Keep this TRUE while you test on your own phones. Set it to FALSE only for the build you publish.
export const USE_TEST_ADS = true;

// Phones that should always get test ads. 'EMULATOR' covers emulators; add your phone's id
// (shown in logcat as "Use RequestConfiguration.Builder().setTestDeviceIds(Arrays.asList("..."))").
export const TEST_DEVICE_IDS: string[] = ['EMULATOR'];

export const bannerUnitId = __DEV__ || USE_TEST_ADS ? TestIds.BANNER : BANNER_UNIT_ID;

let started = false;
export async function initAds() {
  if (started) return;
  started = true;
  try {
    await mobileAds().setRequestConfiguration({
      maxAdContentRating: MaxAdContentRating.PG, // family friendly
      testDeviceIdentifiers: TEST_DEVICE_IDS,
    });
    await mobileAds().initialize();
  } catch {
    // ads are optional - the game must work without them
  }
}
