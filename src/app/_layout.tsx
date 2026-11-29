import AnimatedSplash from "@/components/AnimatedSplash";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { initAds } from "../lib/ads";
import { NetProvider } from "../lib/net";

SplashScreen.preventAutoHideAsync().catch(() => {}); // the animated splash hides it when ready

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    initAds();
  }, []);

  return (
    <NetProvider>
      <View style={{ flex: 1, backgroundColor: "#0f172a" }}>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: "#0f172a" },
          }}
        />
        {showSplash && <AnimatedSplash onDone={() => setShowSplash(false)} />}
      </View>
    </NetProvider>
  );
}
