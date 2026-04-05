# Baseball Coach App

A free, offline-first, cross-platform baseball coaching app built with React Native + Expo.

## Features

- **Team Management**: JV, Frosh, Varsity rosters with promote/demote
- **Player Profiles**: Position, batting hand, throwing hand, injury status, sprint speed, home-to-first time
- **Live Game Scoring**: Pitch-by-pitch entry with scoreboard, count, base runners
- **Pitch Tracking**: Call (ball/strike/foul/HBP/in-play), pitch type, location (3x3 zone grid), speed
- **Hit Tracking**: Result, field location, distance (ft), exit velocity
- **Complete Stats**: AVG, OBP, SLG, OPS, ERA, WHIP, K/9, BB/9, FIP, and more
- **Advanced Stats**: WAR, wRC+, BABIP, ISO, K%, BB%
- **Split Stats**: Home/Away, Day/Night, Late Innings (7+), High Leverage, vs LHP/RHP, RISP, 2 Outs
- **Spray Charts**: Visual hit location plots
- **Pitch Heatmaps**: Zone frequency visualization
- **Batting Order Generator**: Automated lineup recommendations based on stats and opponent
- **Video Radar Gun**: Frame-by-frame speed calculation for pitches, bat speed, and sprint speed
- **CSV Export**: Export batting stats, pitching stats, and game logs
- **Google Drive Backup**: Optional cloud backup (requires setup)

## Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI: `npm install -g expo-cli` (optional, npx works)
- For Android APK: EAS CLI: `npm install -g eas-cli`
- For iOS: macOS with Xcode installed

## Quick Start

```bash
cd baseball-coach-app

# Install dependencies (already done if you cloned)
npm install

# Start development server
npx expo start

# Scan QR code with Expo Go app on your phone
# Or press 'a' for Android emulator, 'i' for iOS simulator
```

## Build Android APK

### Option 1: EAS Build (cloud, no Android Studio needed)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo (free account)
eas login

# Configure build
eas build:configure

# Build APK
eas build --platform android --profile preview
```

### Option 2: Local Build

```bash
# Generate native project
npx expo prebuild --platform android

# Build with Gradle
cd android && ./gradlew assembleRelease
# APK will be at android/app/build/outputs/apk/release/
```

## Build iOS

```bash
# Requires macOS with Xcode

# Option 1: EAS Build
eas build --platform ios

# Option 2: Local
npx expo prebuild --platform ios
cd ios && pod install
# Open .xcworkspace in Xcode and build
```

## Project Structure

```
src/
  database/     - SQLite schema, CRUD operations, stat calculations
  models/       - TypeScript type definitions
  context/      - React Context for app state and live game state
  screens/      - All app screens (Home, Teams, LiveGame, PitchEntry, etc.)
  components/   - Reusable UI components (Scoreboard, PitchZoneGrid, etc.)
  utils/        - Batting order algorithm, video analysis, CSV export
  navigation/   - React Navigation setup (bottom tabs + stack)
```

## Database

All data stored locally in SQLite via `expo-sqlite`. Tables:

- `players` - Roster with positions, handedness, speed metrics
- `games` - Game metadata (opponent, date, location, weather)
- `at_bats` - Each plate appearance with result, hit details, distance
- `pitches` - Each pitch with call, type, zone, speed
- `game_state` - Persisted live game state (resume after app close)
- `video_measurements` - Speed measurements from video analysis

## Google Drive Backup Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project and enable Google Drive API
3. Create OAuth 2.0 credentials (iOS/Android app type)
4. Replace `YOUR_GOOGLE_CLIENT_ID` in `src/utils/googleDrive.ts`

## Tech Stack

- React Native + Expo SDK 54
- TypeScript
- expo-sqlite (local database)
- @react-navigation (navigation)
- expo-haptics (tactile feedback)
- expo-file-system + expo-sharing (export)
- expo-auth-session (Google Drive auth)

## License

Free and open source. No ads, no subscriptions, no in-app purchases.
