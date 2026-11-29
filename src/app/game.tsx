import { useKeepAwake } from "expo-keep-awake";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AdBanner from "../components/AdBanner";
import Board from "../components/Board";
import { Confetti, WinnerBanner } from "../components/Celebration";
import Dice from "../components/Dice";
import PlayerTag from "../components/PlayerTag";
import { COLORS, COLOR_NAMES, EMOJIS, QUICK_CHAT } from "../lib/ludo";
import { useNet } from "../lib/net";

const TAG_H = 54; // height of one row of name tags

export default function Game() {
  const router = useRouter();
  const { width, height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets(); // status bar / notch on top, gesture bar or 3-button bar at the bottom
  const { state, myId, role, hostIp, reactions, act, leave } = useNet();
  useKeepAwake(); // host phone must never sleep, or the server stops
  const [doneRoll, setDoneRoll] = useState(-1);
  const [showReact, setShowReact] = useState(false);
  const [area, setArea] = useState<{ w: number; h: number } | null>(null); // space really left for the board block
  const isHost = role === "host";

  const confirmLeave = () =>
    Alert.alert(
      isHost ? "End the game for everyone?" : "Leave the room?",
      isHost
        ? "You are the host, so the game ends for all players."
        : "You cannot rejoin once the game has started.",
      [
        { text: "Stay", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: () => {
            leave();
            router.replace("/");
          },
        },
      ],
    );

  useEffect(() => {
    if (!state || !myId) router.replace("/");
  }, [state, myId]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      confirmLeave();
      return true;
    });
    return () => sub.remove();
  }, [isHost]);

  if (!state || !myId) return null;

  const me = state.players.find((p) => p.id === myId);
  const mySeat = me?.seat;
  const steps = mySeat === undefined ? 0 : (3 - mySeat + 4) % 4; // quarter-turns the board is rotated
  const cur = state.players[state.turn];
  const myTurn = cur?.id === myId;
  const locked = state.dice !== null && doneRoll !== state.rolls; // dice still rolling
  const winner =
    state.winner !== null && state.winner >= 0
      ? state.players[state.winner]
      : null;
  const sendReaction = (e: string) => {
    act({ type: "emoji", e });
    setShowReact(false);
  };

  // The board block (tags + board + tags) gets whatever space is left; the board is as big as fits.
  const size = area
    ? Math.max(160, Math.min(area.w - 8, 440, area.h - TAG_H * 2))
    : 0;
  const panelW = Math.min(width - 16, 440);
  const showAd = winH >= 680; // small screens keep every pixel for the board

  // screen position 0=top-left 1=top-right 2=bottom-right 3=bottom-left (mine is always 3)
  const tagAt = (pos: number) => {
    const i = state.players.findIndex((p) => (p.seat + steps) % 4 === pos);
    if (i < 0) return <View style={{ flex: 1 }} />;
    const p = state.players[i];
    return (
      <PlayerTag
        key={p.id}
        name={p.name}
        label={COLOR_NAMES[p.seat]}
        color={COLORS[p.seat]}
        home={state.tokens[i]?.filter((t) => t === 56).length ?? 0}
        isTurn={state.phase === "playing" && i === state.turn}
        isMe={p.id === myId}
        connected={p.connected}
        reactions={reactions.filter((r) => r.from === p.id)}
      />
    );
  };

  return (
    <View
      style={[
        s.root,
        { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 },
      ]}
    >
      <Text style={s.code}>Room 1111 · {state.players.length}/4</Text>

      {state.phase === "lobby" ? (
        <View style={s.lobby}>
          {isHost && (
            <Text style={s.hint}>
              Tell others to join with IP:{" "}
              {hostIp ??
                '192.168.43.1 (or check "Gateway" in their Wi-Fi details)'}
            </Text>
          )}
          {state.players.map((p) => (
            <Text key={p.id} style={s.player}>
              {p.id === state.hostId ? "👑 " : "• "}
              {p.name}
              {p.id === myId ? " (you)" : ""}
            </Text>
          ))}
          {isHost ? (
            <Pressable
              style={[s.btn, state.players.length < 2 && { opacity: 0.4 }]}
              disabled={state.players.length < 2}
              onPress={() => act({ type: "start" })}
            >
              <Text style={s.btnText}>
                {state.players.length < 2
                  ? "Waiting for players…"
                  : "Start Game"}
              </Text>
            </Pressable>
          ) : (
            <Text style={s.hint}>Waiting for host to start…</Text>
          )}
        </View>
      ) : (
        <>
          {/* flexible area: measured, so the board always fits this exact screen */}
          <View
            style={s.area}
            onLayout={(e) => {
              const { width: w, height: h } = e.nativeEvent.layout;
              setArea((prev) =>
                prev && Math.abs(prev.w - w) < 1 && Math.abs(prev.h - h) < 1
                  ? prev
                  : { w, h },
              );
            }}
          >
            {size > 0 && (
              <View style={{ width: size }}>
                <View style={s.tagRow}>
                  {tagAt(0)}
                  {tagAt(1)}
                </View>
                <Board
                  state={state}
                  myId={myId}
                  size={size}
                  locked={locked}
                  viewSeat={mySeat}
                  onMove={(k) => act({ type: "move", token: k })}
                />
                <View style={s.tagRow}>
                  {tagAt(3)}
                  {tagAt(2)}
                </View>
              </View>
            )}
          </View>

          {/* fixed-height controls */}
          <Text style={s.msg} numberOfLines={1}>
            {state.msg}
          </Text>
          <View style={s.mainRow}>
            {state.phase === "playing" && (
              <>
                <Dice
                  value={state.dice}
                  rollKey={state.rolls}
                  color={COLORS[cur?.seat ?? 0]}
                  onSettled={setDoneRoll}
                />
                <Pressable
                  style={[
                    s.btn,
                    { flex: 1, minWidth: 0 },
                    !(myTurn && state.dice === null) && { opacity: 0.4 },
                  ]}
                  disabled={!(myTurn && state.dice === null)}
                  onPress={() => act({ type: "roll" })}
                >
                  <Text style={s.btnText} numberOfLines={1}>
                    {myTurn
                      ? state.dice === null
                        ? "Roll Dice"
                        : locked
                          ? "Rolling…"
                          : "Tap a glowing token"
                      : `${cur?.name}'s turn`}
                  </Text>
                </Pressable>
              </>
            )}
            {state.phase === "finished" &&
              (isHost ? (
                <Pressable
                  style={[s.btn, { flex: 1 }]}
                  onPress={() => act({ type: "reset" })}
                >
                  <Text style={s.btnText}>Back to Lobby</Text>
                </Pressable>
              ) : (
                <Text style={[s.hint, { flex: 1 }]}>Waiting for host…</Text>
              ))}
          </View>
        </>
      )}

      <View style={s.footRow}>
        {state.phase !== "lobby" && (
          <Pressable style={s.reactBtn} onPress={() => setShowReact((v) => !v)}>
            <Text style={s.reactBtnText}>
              {showReact ? "✕ Close" : "😊 React"}
            </Text>
          </Pressable>
        )}
        <Pressable onPress={confirmLeave} style={s.leaveBtn}>
          <Text style={s.leave}>Leave</Text>
        </Pressable>
      </View>

      {showAd && <AdBanner />}

      {/* reactions panel floats over the screen, so opening it never resizes the board */}
      {showReact && (
        <>
          <Pressable
            style={[StyleSheet.absoluteFill, { zIndex: 80 }]}
            onPress={() => setShowReact(false)}
          />
          <View
            style={[
              s.panel,
              {
                width: panelW,
                left: (width - panelW) / 2,
                bottom: insets.bottom + 64 + (showAd ? 70 : 0),
              },
            ]}
          >
            <View style={s.emojiGrid}>
              {EMOJIS.map((e) => (
                <Pressable
                  key={e}
                  style={s.emojiBtn}
                  onPress={() => sendReaction(e)}
                >
                  <Text style={s.emoji}>{e}</Text>
                </Pressable>
              ))}
            </View>
            <View style={s.chatWrap}>
              {QUICK_CHAT.map((t) => (
                <Pressable
                  key={t}
                  style={s.chip}
                  onPress={() => sendReaction(t)}
                >
                  <Text style={s.chipText}>{t}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </>
      )}

      {/* winner celebration also floats, so the layout never jumps */}
      {state.phase === "finished" && winner && (
        <>
          <View pointerEvents="none" style={s.winOverlay}>
            <View style={s.winCard}>
              <WinnerBanner name={winner.name} isMe={winner.id === myId} />
            </View>
          </View>
          <Confetti />
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0f172a",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  code: { color: "#fff", fontSize: 18, fontWeight: "700", height: 26 },
  area: {
    flex: 1,
    minHeight: 0,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  lobby: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  tagRow: { flexDirection: "row", height: TAG_H, zIndex: 20 },
  hint: { color: "#94a3b8", textAlign: "center" },
  player: { color: "#fff", fontSize: 18 },
  btn: {
    backgroundColor: "#6366f1",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    minWidth: 200,
  },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  msg: { color: "#e2e8f0", fontSize: 15, height: 24, textAlign: "center" },
  mainRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    width: "92%",
    maxWidth: 440,
    height: 68,
    justifyContent: "center",
  },
  footRow: { flexDirection: "row", gap: 18, alignItems: "center", height: 46 },
  reactBtn: {
    backgroundColor: "#1e293b",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  reactBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  leaveBtn: { paddingHorizontal: 12, paddingVertical: 9 },
  leave: { color: "#f87171", fontSize: 15 },
  panel: {
    position: "absolute",
    zIndex: 90,
    backgroundColor: "#1e293b",
    borderRadius: 16,
    padding: 10,
    gap: 10,
    elevation: 12,
  },
  emojiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  emojiBtn: {
    backgroundColor: "#0f172a",
    borderRadius: 24,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: { fontSize: 26 },
  chatWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  chip: {
    backgroundColor: "#334155",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipText: { color: "#fff", fontWeight: "600", fontSize: 13 },
  winOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 90,
  },
  winCard: {
    backgroundColor: "rgba(15,23,42,0.9)",
    borderRadius: 22,
    paddingHorizontal: 28,
    paddingVertical: 18,
    borderWidth: 2,
    borderColor: "#fbbf24",
  },
});
