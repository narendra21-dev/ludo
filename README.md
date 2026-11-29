<div align="center">

# 🎲 Offline Ludo

**Play Ludo with 2–4 friends on one phone hotspot — no internet, no server, no accounts.**

![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Android](https://img.shields.io/badge/Android-ready-3DDC84?logo=android&logoColor=white)
![Offline](https://img.shields.io/badge/works-100%25%20offline-ef4444)

<!-- 📸 Add your screenshots here, e.g.
<img src="docs/screenshots/board.png" width="260" /> <img src="docs/screenshots/lobby.png" width="260" />
-->

<br />

<a href="https://github.com/narendra21-dev/ludo/releases/download/v1.0.0/Ludo.apk">
  <img src="https://img.shields.io/badge/⬇_Download_Ludo_APK-v1.0.0_(111.5_MB)-2ea44f?style=for-the-badge&logo=android&logoColor=white" alt="Download Ludo APK" />
</a>

</div>

---

## 📸 App Screenshots

<p align="center">
  <img src="docs/screenshots/Screenshot_1795960254.png" alt="Splash screen" width="200" />
  <img src="docs/screenshots/Screenshot_1795960274.png" alt="Ludo Hotspot splash" width="200" />
  <img src="docs/screenshots/Screenshot_1795960281.png" alt="Host a game" width="200" />
  <img src="docs/screenshots/Screenshot_1795960287.png" alt="Join a game" width="200" />
  <img src="docs/screenshots/Screenshot_1795960308.jpg" alt="Join room screen" width="200" />
  <img src="docs/screenshots/Screenshot_1795960318.png" alt="Room waiting lobby" width="200" />
  <img src="docs/screenshots/Screenshot_1795960321.png" alt="Board start" width="200" />
  <img src="docs/screenshots/Screenshot_1795960325.png" alt="Pawn movement" width="200" />
  <img src="docs/screenshots/Screenshot_1795960354.jpg" alt="Active gameplay" width="200" />
</p>

---

## 📖 Contents

- [Download APK](#-download-apk)
- [Features](#-features)
- [How it works](#-how-it-works)
- [Quick start](#-quick-start)
- [Build the APK](#-build-the-apk)
- [How to play](#-how-to-play)
- [Game rules](#-game-rules)
- [Project structure](#-project-structure)
- [Network protocol](#-network-protocol)
- [Customize](#-customize)
- [Troubleshooting](#-troubleshooting)
- [Roadmap](#-roadmap)

---

## 📥 Download APK

Download **`Ludo.apk`** from the [v1.0.0 GitHub Release](https://github.com/narendra21-dev/ludo/releases/tag/v1.0.0) or click the **Download Ludo APK** button at the top.

1. Download `Ludo.apk` on your Android phone.
2. Open it from **Downloads** or your notification bar.
3. If prompted, enable **Allow from this source** and tap **Install**.

---

## ✨ Features

|                                        |                                                                                             |
| -------------------------------------- | ------------------------------------------------------------------------------------------- |
| 📡 **Fully offline**                   | Runs over a phone hotspot or any local Wi-Fi. No internet needed once the app is installed. |
| 🏠 **Host-in-app server**              | One phone hosts the game inside the app (raw TCP). Nothing else to run.                     |
| 👥 **2–4 players**                     | Room code `1111`. Two players sit opposite each other.                                      |
| 🔄 **Your yard is always bottom-left** | Every phone rotates the board so _your_ colour is at the bottom — game logic is untouched.  |
| 🎬 **Smooth animations**               | Square-by-square pawn hops, rolling dice, pulsing movable pawns, landing hints, turn glow.  |
| 🧩 **Pawns never hide each other**     | 2, 3 or 4 pawns on one square (and in the home triangle) are laid out side by side.         |
| 🏆 **Win celebration**                 | Golden ring when a pawn reaches home, trophy + confetti for the winner.                     |
| 😊 **Emoji & quick chat**              | 10 emojis and 6 one-tap phrases that pop up above the sender's name tag.                    |
| 🤖 **Auto-move**                       | If only one move is possible, it plays itself.                                              |
| 📱 **Safe-area aware**                 | Works with gesture bars, 3-button bars, notches and short screens.                          |
| 🔒 **Screen stays awake**              | So the host phone never goes to sleep and drops the game.                                   |

---

## 🧠 How it works

One phone is the **host**. It runs the TCP server _and_ the game engine inside the app. Everyone else is a thin client that sends actions and draws the state it receives.

```mermaid
flowchart LR
    subgraph Hotspot["📶 Phone hotspot / local Wi-Fi (no internet)"]
        H["👑 Host phone<br/>TCP server + Ludo engine"]
        P2["📱 Player 2"]
        P3["📱 Player 3"]
        P4["📱 Player 4"]
    end
    P2 -- "roll / move / emoji" --> H
    P3 -- "roll / move / emoji" --> H
    P4 -- "roll / move / emoji" --> H
    H -- "full game state" --> P2
    H -- "full game state" --> P3
    H -- "full game state" --> P4
```

- The **host is authoritative**: it rolls the dice, validates every move and broadcasts the new state.
- Clients only render. A phone's board is just a **rotated view**, so everyone still plays the same game.
- Transport is **newline-delimited JSON over raw TCP** (`react-native-tcp-socket`), port `8080`.

---

## 🚀 Quick start

### Prerequisites

- **Node.js** 22.13+ (or 24.3+ / 26+)
- **JDK 17**
- **Android Studio** with an SDK, build-tools and NDK
- An Android phone or emulator

> ⚠️ **Expo Go is not supported.** The app uses a native TCP module, so it needs a development or release build.

### Install

```bash
git clone https://github.com/narendra21-dev/ludo.git
cd ludo
npm install
npx expo install expo-router react react-native react-native-screens react-native-safe-area-context expo-linking expo-constants expo-status-bar expo-network expo-keep-awake expo-system-ui expo-build-properties react-native-tcp-socket
```

### Run on a connected phone (USB debugging on)

```bash
npx expo prebuild --platform android
npx expo run:android --variant release
```

### Develop with fast reload

```bash
npx expo run:android          # builds & installs the dev client once
npx expo start --dev-client   # then edit JS and reload instantly
```

> 💡 **Keep the project path short and free of spaces** (for example `D:\ludo`). Long Windows paths break the C++ part of the Android build.

---

## 📦 Build the APK

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease        # Windows: .\gradlew.bat assembleRelease
```

Your APK:

```
android/app/build/outputs/apk/release/app-release.apk
```

Send it to the other phones with Bluetooth, Nearby Share or USB and install it. Release builds **bundle the JavaScript**, so the app runs with no PC and no internet.

<details>
<summary><b>🔁 Avoid downloading Gradle again and again</b></summary>

Gradle keeps every version in `~/.gradle/wrapper/dists`. A download only happens when a project asks for a version you don't have yet.

1. Run `npx expo prebuild --platform android` and open `android/gradle/wrapper/gradle-wrapper.properties` to see the version the project wants.
2. Download that exact `-bin.zip` once (browser or download manager) and install it into the cache — see `tools/setup-gradle-global.ps1`:

   ```powershell
   powershell -ExecutionPolicy Bypass -File tools\setup-gradle-global.ps1 -ZipDir C:\gradle -FromProject .
   ```

3. Every project that needs that version now builds with no Gradle download. Build with `--offline` afterwards if you like.

</details>

---

## 🎮 How to play

1. **Phone A:** turn on **Mobile Hotspot**.
2. **Other phones:** connect to that hotspot and **turn off mobile data** (otherwise Android may route around a Wi-Fi network that has no internet).
3. **Host:** open the app → enter a name → **Create Room**. The lobby shows the IP to share.
   If it isn't shown, it is usually `192.168.43.1` (on other phones: Wi-Fi details → _Gateway_).
4. **Players:** enter the host IP and room code `1111` → **Join Room**.
5. **Host:** tap **Start Game** (2–4 players).

During the game:

| Action        | How                                                        |
| ------------- | ---------------------------------------------------------- |
| Roll the dice | Tap **Roll Dice** on your turn                             |
| Move a pawn   | Tap a **glowing pawn** (a faint ring shows where it lands) |
| React         | Tap **😊 React** → pick an emoji or a quick message        |
| Leave         | **Leave** or the Android back button (asks to confirm)     |

---

## 📜 Game rules

| Rule              | Detail                                                                     |
| ----------------- | -------------------------------------------------------------------------- |
| Leaving the yard  | Roll a **6**                                                               |
| Extra turn        | A **6**, a capture, or a pawn reaching home                                |
| Three 6s in a row | The turn is lost                                                           |
| Capture           | Landing on a lone opponent sends it back to its yard (not on safe squares) |
| Safe squares      | Start squares and ★ squares                                                |
| Reaching home     | An **exact roll** is needed                                                |
| Winning           | First player with all **4 pawns home**                                     |
| Seats             | 2 players sit opposite each other; 3–4 take turns clockwise                |

---

## 🗂 Project structure

```
app/
  _layout.tsx        Providers, status bar, stack
  index.tsx          Menu: create or join a room
  game.tsx           Lobby, board, dice, reactions, winner
components/
  Board.tsx          15×15 board, rotation, yards, hints, pawn layout
  Pawn.tsx           Animated pawn (hops, sharing layout, home slots)
  Dice.tsx           Rolling dice with real pips
  PlayerTag.tsx      Name tag, turn glow, floating reactions
  Celebration.tsx    Confetti and winner banner
lib/
  ludo.ts            Pure game engine, board coordinates, constants
  net.tsx            TCP host/client, state sync, reactions
plugins/
  withGradleVersion.js   Optional: pin the Gradle version on prebuild
tools/
  setup-gradle-global.ps1  Install a Gradle version into the shared cache
  check-dev-setup.ps1      Check your Android/Expo/Flutter setup
```

> If your project uses a `src/` folder, the same folders live under `src/`.

---

## 🔌 Network protocol

Newline-delimited JSON, one message per line.

| Direction     | Message                         | Purpose                               |
| ------------- | ------------------------------- | ------------------------------------- |
| client → host | `{"type":"join","name","code"}` | Join the room                         |
| host → client | `{"type":"joined","id"}`        | Join accepted                         |
| host → client | `{"type":"state","state":{…}}`  | Full game state after every change    |
| host → client | `{"type":"emoji","item":{…}}`   | A reaction to show                    |
| host → client | `{"type":"error","message"}`    | Wrong code, room full, game started   |
| client → host | `{"type":"start"}`              | Host starts the game                  |
| client → host | `{"type":"roll"}`               | Roll the dice                         |
| client → host | `{"type":"move","token":0-3}`   | Move a pawn                           |
| client → host | `{"type":"emoji","e":"😂"}`     | Send a reaction (rate limited)        |
| client → host | `{"type":"reset"}`              | Host returns to the lobby after a win |

---

## 🛠 Customize

All the knobs are in `lib/ludo.ts`:

| Constant     | Default   | What it does                                 |
| ------------ | --------- | -------------------------------------------- |
| `ROOM_CODE`  | `'1111'`  | The room code players type                   |
| `PORT`       | `8080`    | TCP port of the host                         |
| `AUTO_MOVE`  | `true`    | Play automatically when only one move exists |
| `EMOJIS`     | 10 emojis | Reaction buttons                             |
| `QUICK_CHAT` | 6 phrases | One-tap messages                             |

Before publishing, also change the package name `com.yourname.offlineludo` in `app.json`.

---

## 🩺 Troubleshooting

| Problem                                      | Fix                                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------------ |
| **Cannot reach host**                        | Same hotspot/Wi-Fi? Correct IP? Turn **off mobile data** on all phones.        |
| **Wrong room code**                          | The default is `1111`.                                                         |
| **Build fails with `ninja: error: mkdir …`** | The project path is too long. Move it to something like `D:\ludo` and rebuild. |
| **Gradle keeps downloading**                 | See _Avoid downloading Gradle again and again_ above.                          |
| **Game ends for everyone**                   | The host phone left or went offline — the host is the server.                  |
| **Can't join after the game started**        | Joining is only possible in the lobby.                                         |
| **"Open debugger to view warnings"**         | A debug-build banner; it doesn't appear in release builds.                     |

Tip: run `tools/check-dev-setup.ps1` to check your Java, Android SDK, NDK, Node, Gradle cache and emulators in one go.

---

## 🗺 Roadmap

- [x] Offline host-in-app multiplayer
- [x] Board rotation (your yard at the bottom-left)
- [x] Pawn, dice and win animations
- [x] Shared-square layouts and home triangle slots
- [x] Emoji reactions and quick chat
- [ ] Rejoin after a disconnect
- [ ] Block rule (two pawns of one colour block opponents)
- [ ] Rankings for 2nd and 3rd place
- [ ] Sound effects and vibration
- [ ] Auto-discover the host (no IP typing)
- [ ] iOS support for hosting

---

## 🙌 Credits

Made with ❤️ by [@narendra21-dev](https://github.com/narendra21-dev).
Built with [Expo](https://expo.dev), [Expo Router](https://docs.expo.dev/router/introduction) and [`react-native-tcp-socket`](https://www.npmjs.com/package/react-native-tcp-socket).

## 📄 License

Licensed under the terms of the [LICENSE](LICENSE) file in this repository.

### 📦 Assets (`v1.0.0`)

| Asset                              | Size     | Download                                                                                  |
| :--------------------------------- | :------- | :---------------------------------------------------------------------------------------- |
| **`Ludo.apk`** (Android Installer) | 111.5 MB | [Download APK](https://github.com/narendra21-dev/ludo/releases/download/v1.0.0/Ludo.apk)  |
| **Source code (zip)**              | —        | [Download ZIP](https://github.com/narendra21-dev/ludo/archive/refs/tags/v1.0.0.zip)       |
| **Source code (tar.gz)**           | —        | [Download TAR.GZ](https://github.com/narendra21-dev/ludo/archive/refs/tags/v1.0.0.tar.gz) |
