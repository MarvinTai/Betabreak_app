# 🚀 BetaBreak Setup Guide

## Quick Start (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Claude API (Optional for testing)

**Option A: Use Mock Mode (Recommended for initial testing)**
The app is already configured to use mock data by default. Just start the app and skip to step 3!

**Option B: Use Real Claude API**
1. Get your API key from [Anthropic Console](https://console.anthropic.com/)
2. Open `config/api.ts`
3. Update the configuration:
```typescript
export const API_CONFIG = {
  CLAUDE_API_KEY: 'sk-ant-api03-xxxxx', // Your actual API key
  ENABLE_MOCK_ANALYSIS: false, // Set to false to use real API
  // ... rest of config
};
```

### 3. Start the App
```bash
npm start
```

Then:
- Press `i` to run on iOS Simulator (Mac only)
- Press `a` to run on Android Emulator
- Scan QR code with Expo Go app on your phone

### 4. Test the App

1. **Home Screen**: You'll see the challenge of the day
2. **Record Video**: Tap "Record Challenge" and grant camera permissions
3. **Analysis**: After recording, the app will analyze your video (using mock data initially)
4. **Training Plan**: View your personalized training recommendations

## Detailed Setup

### iOS Setup (Mac Required)

1. **Install Xcode** (from App Store)
2. **Install iOS Simulator**:
   ```bash
   xcode-select --install
   ```
3. **Run the app**:
   ```bash
   npm run ios
   ```

### Android Setup

1. **Install Android Studio** from [developer.android.com](https://developer.android.com/studio)
2. **Set up Android Emulator**:
   - Open Android Studio
   - Go to Tools → Device Manager
   - Create a new virtual device (Pixel 5 recommended)
3. **Run the app**:
   ```bash
   npm run android
   ```

### Physical Device Testing

1. **Install Expo Go**:
   - iOS: [App Store](https://apps.apple.com/app/expo-go/id982107779)
   - Android: [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. **Start development server**:
   ```bash
   npm start
   ```

3. **Scan QR code** with your phone:
   - iOS: Use Camera app
   - Android: Use Expo Go app

### Camera Permissions

The first time you use the recording feature, the app will request:
- Camera access
- Microphone access
- Photo library access

**If permissions are denied:**
1. Go to phone Settings
2. Find BetaBreak (or Expo Go)
3. Enable Camera, Microphone, and Photos permissions
4. Restart the app

## Project Structure Overview

```
react_native_beta_break/
├── app/                      # All screens and routes
│   ├── (tabs)/              # Tab navigation screens
│   │   ├── index.tsx        # 🏠 Home screen
│   │   ├── explore.tsx      # 📊 Progress screen
│   │   └── _layout.tsx      # Tab bar configuration
│   ├── record.tsx           # 📹 Video recording screen
│   ├── analysis.tsx         # 🔍 Analysis results screen
│   ├── training-plan.tsx    # 💪 Training plan screen
│   └── _layout.tsx          # Root layout
├── services/
│   └── claude-api.ts        # 🤖 AI integration
├── config/
│   └── api.ts               # ⚙️ Configuration
├── constants/
│   └── theme.ts             # 🎨 App colors & theme
├── components/              # Reusable components
└── assets/                  # Images and icons
```

## Features Walkthrough

### 1. Home Screen (`app/(tabs)/index.tsx`)
- Challenge of the Day card
- Quick actions (Record, Progress, Training, Coach)
- Recent sessions list
- Beautiful blue gradient design matching mockups

### 2. Video Recording (`app/record.tsx`)
- Full-screen camera view
- Recording timer
- Camera flip (front/back)
- Recording tips overlay
- Save to library automatically

### 3. Analysis Results (`app/analysis.tsx`)
- Loading animation while processing
- Overall performance score (0-10)
- Skill breakdowns (Footwork, Hand Placement, Body Position, Efficiency)
- Areas for improvement with severity indicators
- Recommended drills with difficulty levels
- Create training plan button

### 4. Training Plan (`app/training-plan.tsx`)
- Weekly schedule (Monday-Sunday)
- Different focus each day
- Detailed exercise lists
- Progress tracking
- Export to calendar (coming soon)

### 5. Progress Tracking (`app/(tabs)/explore.tsx`)
- Average score tracking
- Session statistics
- Skill progress charts
- Activity overview
- Recent achievements

## Troubleshooting

### Common Issues

**1. "Cannot find module" errors**
```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npx expo start -c
```

**2. Camera not working**
- Grant permissions in Settings
- Restart the app
- Try physical device instead of simulator

**3. "Metro bundler error"**
```bash
# Kill all node processes
killall node
# Restart
npm start
```

**4. Expo Go connection issues**
- Ensure phone and computer are on same WiFi
- Disable VPN if active
- Try tunnel mode: `npx expo start --tunnel`

**5. iOS Simulator camera**
Note: iOS Simulator doesn't have a real camera. Use a physical device for camera testing, or the app will show mock camera views.

**6. Android Emulator performance**
Enable hardware acceleration:
- Open Android Studio
- Tools → AVD Manager
- Edit your device
- Enable "Hardware - GLES 2.0"

## Development Tips

### Hot Reload
The app automatically reloads when you save files. If it doesn't:
- Shake your device
- Press `r` in terminal to reload
- Press `Cmd+D` (iOS) or `Cmd+M` (Android) for dev menu

### Debug Tools
- Console logs: Check Metro bundler terminal
- React DevTools: Press `Shift+M` in terminal
- Network requests: Use React Native Debugger

### Making Changes

**Update Theme Colors** → `constants/theme.ts`
**Add New Screen** → Create file in `app/` directory
**Modify API** → `services/claude-api.ts`
**Change Config** → `config/api.ts`

## Next Steps

1. ✅ Test the app with mock data
2. ✅ Record a test video
3. ✅ View analysis results
4. ✅ Explore training plans
5. 🔄 Add your Claude API key for real analysis
6. 🎯 Customize the training plans
7. 📱 Test on physical device
8. 🚀 Deploy to App Store / Play Store

## Need Help?

- Check the main [README.md](./README.md) for feature documentation
- Review code comments in each file
- Test with mock data first before adding API key

---

**Ready to climb?** Run `npm start` and start building! 🧗‍♂️



