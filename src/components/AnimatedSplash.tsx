import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { markSplashDone } from "../lib/splashState";

const LUDO = ["L", "U", "D", "O"];
const LUDO_COLORS = ["#ef4444", "#22c55e", "#eab308", "#3b82f6"];
const HOTSPOT = "HOTSPOT".split("");
const LOGO = 200; // dp - same as imageWidth of the native splash, so the hand-over is seamless
const ORBIT = 150; // radius of the orbiting pawns
const BAR = 170;

export default function AnimatedSplash({ onDone }: { onDone: () => void }) {
  const { height } = useWindowDimensions();
  const fade = useRef(new Animated.Value(1)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const bounce = useRef(new Animated.Value(0)).current;
  const orbit = useRef(new Animated.Value(0)).current;
  const letters = useRef(
    [...LUDO, ...HOTSPOT].map(() => new Animated.Value(0)),
  ).current;
  const tag = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(0)).current;
  const started = useRef(false);

  const start = () => {
    if (started.current) return;
    started.current = true;
    SplashScreen.hideAsync().catch(() => {}); // native splash was identical, so this is invisible

    Animated.parallel([
      // the dice "rolls" and bounces
      Animated.timing(spin, {
        toValue: 1,
        duration: 950,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(bounce, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.spring(bounce, {
          toValue: 0,
          friction: 4,
          tension: 90,
          useNativeDriver: true,
        }),
      ]),
      // four pawns fly in around the dice
      Animated.timing(orbit, {
        toValue: 1,
        duration: 1500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      // name appears letter by letter
      Animated.sequence([
        Animated.delay(650),
        Animated.stagger(
          55,
          letters.map((v) =>
            Animated.timing(v, {
              toValue: 1,
              duration: 340,
              easing: Easing.out(Easing.back(2)),
              useNativeDriver: true,
            }),
          ),
        ),
      ]),
      Animated.sequence([
        Animated.delay(1350),
        Animated.timing(tag, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(bar, {
        toValue: 1,
        duration: 2200,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      markSplashDone(); // menu starts its entrance animation while we fade out
      Animated.timing(fade, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => onDone());
    }, 2500);
  };

  useEffect(() => {
    const t = setTimeout(start, 700); // fallback if the image callback never fires
    return () => clearTimeout(t);
  }, []);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });
  const logoScale = bounce.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.18],
  });
  const orbitRot = orbit.interpolate({
    inputRange: [0, 1],
    outputRange: ["-270deg", "0deg"],
  });
  const orbitOpacity = orbit.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 1, 1],
  });
  const orbitScale = orbit.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  });
  const centerY = height / 2;

  const letter = (v: Animated.Value) => ({
    opacity: v,
    transform: [
      {
        translateY: v.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }),
      },
      { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
    ],
  });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, s.root, { opacity: fade }]}>
      {/* orbiting pawns */}
      <Animated.View
        pointerEvents="none"
        style={[
          s.orbit,
          {
            top: centerY - ORBIT,
            opacity: orbitOpacity,
            transform: [{ rotate: orbitRot }, { scale: orbitScale }],
          },
        ]}
      >
        {LUDO_COLORS.map((c, i) => {
          const a = Math.PI / 4 + (i * Math.PI) / 2;
          return (
            <View
              key={c}
              style={[
                s.pawn,
                {
                  backgroundColor: c,
                  left: ORBIT + Math.cos(a) * ORBIT - 11,
                  top: ORBIT + Math.sin(a) * ORBIT - 11,
                },
              ]}
            />
          );
        })}
      </Animated.View>

      {/* logo */}
      <Animated.View
        style={{
          position: "absolute",
          top: centerY - LOGO / 2,
          transform: [{ rotate }, { scale: logoScale }],
        }}
      >
        <Image
          source={require("@/assets/images/splash-icon.png")}
          style={{ width: LOGO, height: LOGO }}
          onLoad={start}
        />
      </Animated.View>

      {/* name */}
      <View style={[s.titleBox, { top: centerY + LOGO / 2 + 28 }]}>
        <View style={s.row}>
          {LUDO.map((ch, i) => (
            <Animated.Text
              key={ch}
              style={[s.ludo, { color: LUDO_COLORS[i] }, letter(letters[i])]}
            >
              {ch}
            </Animated.Text>
          ))}
        </View>
        <View style={s.row}>
          {HOTSPOT.map((ch, i) => (
            <Animated.Text
              key={ch + i}
              style={[s.hotspot, letter(letters[LUDO.length + i])]}
            >
              {ch}
            </Animated.Text>
          ))}
        </View>
        <Animated.Text style={[s.tag, { opacity: tag }]}>
          Play together · No internet needed
        </Animated.Text>
      </View>

      {/* loading bar */}
      <View style={s.barTrack}>
        <Animated.View
          style={[
            s.barFill,
            {
              transform: [
                {
                  translateX: bar.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-BAR, 0],
                  }),
                },
              ],
            },
          ]}
        />
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  root: { backgroundColor: "#0f172a", alignItems: "center", zIndex: 9999 },
  orbit: { position: "absolute", width: ORBIT * 2, height: ORBIT * 2 },
  pawn: {
    position: "absolute",
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#fff",
  },
  titleBox: { position: "absolute", alignItems: "center" },
  row: { flexDirection: "row", justifyContent: "center" },
  ludo: { fontSize: 44, fontWeight: "900", letterSpacing: 4 },
  hotspot: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 9,
    color: "#e2e8f0",
  },
  tag: { color: "#94a3b8", fontSize: 13, marginTop: 14, letterSpacing: 0.5 },
  barTrack: {
    position: "absolute",
    bottom: 70,
    width: BAR,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#1e293b",
    overflow: "hidden",
  },
  barFill: {
    width: BAR,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#38bdf8",
  },
});
