import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AdBanner from "../components/AdBanner";
import { ROOM_CODE } from "../lib/ludo";
import { useNet } from "../lib/net";
import { onSplashDone } from "../lib/splashState";

const C = {
  bg: "#0f172a",
  card: "#1e293b",
  line: "#334155",
  sub: "#94a3b8",
  host: "#6366f1",
  join: "#22c55e",
};
const LUDO: [string, string][] = [
  ["L", "#ef4444"],
  ["U", "#22c55e"],
  ["D", "#eab308"],
  ["O", "#3b82f6"],
];
const BLOBS = [
  { c: "#ef4444", top: -90, left: -90 },
  { c: "#22c55e", top: -90, right: -90 },
  { c: "#3b82f6", bottom: 120, left: -110 },
  { c: "#eab308", bottom: 120, right: -110 },
];

function Field({
  label,
  icon,
  ...props
}: { label: string; icon: string } & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      <View style={s.field}>
        <Text style={s.fieldIcon}>{icon}</Text>
        <TextInput style={s.input} placeholderTextColor="#64748b" {...props} />
      </View>
    </View>
  );
}

export default function Menu() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { hostGame, joinGame, state, myId, error, busy } = useNet();
  const [name, setName] = useState("");
  const [ip, setIp] = useState("192.168.43.1");
  const [code, setCode] = useState(ROOM_CODE);
  const [tab, setTab] = useState<"host" | "join">("host");

  // entrance animation (starts when the splash screen starts fading)
  const enter = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let ran = false;
    const run = () => {
      if (ran) return;
      ran = true;
      Animated.stagger(
        120,
        enter.map((v) =>
          Animated.timing(v, {
            toValue: 1,
            duration: 480,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ),
      ).start();
    };
    const off = onSplashDone(run);
    const fallback = setTimeout(run, 4500); // never leave the menu invisible
    return () => {
      off();
      clearTimeout(fallback);
    };
  }, []);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  useEffect(() => {
    if (state && myId) router.replace("/game");
  }, [state, myId]);

  const rise = (v: Animated.Value) => ({
    opacity: v,
    transform: [
      {
        translateY: v.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }),
      },
    ],
  });
  const press = ({ pressed }: { pressed: boolean }) =>
    pressed && { opacity: 0.88, transform: [{ scale: 0.98 }] };

  return (
    <View style={s.root}>
      {BLOBS.map((b, i) => (
        <View
          key={i}
          pointerEvents="none"
          style={[s.blob, { backgroundColor: b.c }, b as any]}
        />
      ))}

      <ScrollView
        contentContainerStyle={[
          s.scroll,
          { paddingTop: insets.top + 24, paddingBottom: 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* header */}
        <Animated.View style={[s.header, rise(enter[0])]}>
          <Animated.Image
            source={require("@/assets/images/splash-icon.png")}
            style={[
              s.logo,
              {
                transform: [
                  {
                    translateY: float.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -8],
                    }),
                  },
                ],
              },
            ]}
          />
          <View style={s.titleRow}>
            {LUDO.map(([ch, col]) => (
              <Text key={ch} style={[s.titleL, { color: col }]}>
                {ch}
              </Text>
            ))}
          </View>
          <Text style={s.titleSub}>HOTSPOT</Text>
          <Text style={s.tagline}>Play together · No internet needed</Text>
        </Animated.View>

        {/* main card */}
        <Animated.View style={[s.card, rise(enter[1])]}>
          <Field
            label="YOUR NAME"
            icon="🙂"
            placeholder="Enter your name"
            value={name}
            onChangeText={setName}
            maxLength={12}
          />

          <View style={s.seg}>
            {(["host", "join"] as const).map((t) => (
              <Pressable
                key={t}
                onPress={() => setTab(t)}
                style={[
                  s.segBtn,
                  tab === t && {
                    backgroundColor: t === "host" ? C.host : C.join,
                  },
                ]}
              >
                <Text style={[s.segText, tab === t && { color: "#fff" }]}>
                  {t === "host" ? "👑  Host a game" : "🔗  Join a game"}
                </Text>
              </Pressable>
            ))}
          </View>

          {tab === "host" ? (
            <>
              <Text style={s.help}>
                You become the server. Friends join with{" "}
                <Text style={s.bold}>your IP</Text> and room code{" "}
                <Text style={s.bold}>{ROOM_CODE}</Text>.
              </Text>
              <Pressable
                style={(p) => [
                  s.cta,
                  { backgroundColor: C.host },
                  busy && s.dim,
                  press(p),
                ]}
                disabled={busy}
                onPress={() => hostGame(name)}
              >
                {busy ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={s.ctaText}>Create Room</Text>
                )}
              </Pressable>
            </>
          ) : (
            <>
              <Field
                label="HOST IP"
                icon="📶"
                placeholder="192.168.43.1"
                value={ip}
                onChangeText={setIp}
                keyboardType="numbers-and-punctuation"
                autoCapitalize="none"
              />
              <Field
                label="ROOM CODE"
                icon="🔑"
                placeholder="1111"
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                maxLength={4}
              />
              <Pressable
                style={(p) => [
                  s.cta,
                  { backgroundColor: C.join },
                  busy && s.dim,
                  press(p),
                ]}
                disabled={busy}
                onPress={() => joinGame(ip, name, code)}
              >
                {busy ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={s.ctaText}>Join Room</Text>
                )}
              </Pressable>
            </>
          )}

          {error && (
            <View style={s.errorBox}>
              <Text style={s.errorText}>⚠️ {error}</Text>
            </View>
          )}
        </Animated.View>

        {/* how it works */}
        <Animated.View style={[s.steps, rise(enter[2])]}>
          {[
            ["📶", "Turn on\nhotspot"],
            ["📱", "Friends\nconnect"],
            ["🎲", "Host creates,\nothers join"],
          ].map(([ic, tx], i) => (
            <View key={i} style={s.step}>
              <Text style={s.stepIcon}>{ic}</Text>
              <Text style={s.stepText}>{tx}</Text>
            </View>
          ))}
        </Animated.View>
      </ScrollView>

      {height >= 600 && (
        <View style={{ paddingBottom: insets.bottom + 6 }}>
          <AdBanner />
        </View>
      )}
      {height < 600 && <View style={{ height: insets.bottom }} />}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg, overflow: "hidden" },
  blob: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    opacity: 0.13,
  },
  scroll: { paddingHorizontal: 20, gap: 18, alignItems: "center" },
  header: { alignItems: "center" },
  logo: { width: 120, height: 120 },
  titleRow: { flexDirection: "row", marginTop: 2 },
  titleL: { fontSize: 38, fontWeight: "900", letterSpacing: 4 },
  titleSub: {
    color: "#e2e8f0",
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 9,
    marginTop: -2,
  },
  tagline: { color: C.sub, fontSize: 13, marginTop: 8 },
  card: {
    width: "100%",
    maxWidth: 460,
    backgroundColor: C.card,
    borderRadius: 22,
    padding: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: C.line,
    elevation: 8,
  },
  label: { color: C.sub, fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  field: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 12,
  },
  fieldIcon: { fontSize: 17, marginRight: 8 },
  input: { flex: 1, color: "#fff", fontSize: 16, paddingVertical: 12 },
  seg: {
    flexDirection: "row",
    backgroundColor: C.bg,
    borderRadius: 14,
    padding: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 11,
    alignItems: "center",
  },
  segText: { color: C.sub, fontWeight: "700", fontSize: 14 },
  help: { color: C.sub, fontSize: 14, lineHeight: 20 },
  bold: { color: "#fff", fontWeight: "800" },
  cta: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 52,
  },
  ctaText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  dim: { opacity: 0.6 },
  errorBox: {
    backgroundColor: "rgba(239,68,68,0.14)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.5)",
    padding: 12,
  },
  errorText: { color: "#fca5a5", fontSize: 13, lineHeight: 18 },
  steps: { flexDirection: "row", gap: 10, width: "100%", maxWidth: 460 },
  step: {
    flex: 1,
    backgroundColor: "rgba(30,41,59,0.7)",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: C.line,
  },
  stepIcon: { fontSize: 22 },
  stepText: {
    color: C.sub,
    fontSize: 11.5,
    textAlign: "center",
    lineHeight: 15,
  },
});
