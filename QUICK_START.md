# 🚀 BetaBreak - Quick Start Guide

## Get Running in 2 Minutes ⏱️

### 1. Install & Start
```bash
npm install
npm start
```

### 2. Choose Platform
Press in terminal:
- `i` for iOS
- `a` for Android
- Scan QR for physical device

### 3. Test the App
- Tap "Record Challenge" on home screen
- Grant camera permissions
- Record a test video (or use mock mode)
- View AI analysis results
- Explore training plans

**That's it!** 🎉

---

## 📱 App Navigation

```
┌─────────────────────────────────────┐
│         🧗 BetaBreak                │
├─────────────────────────────────────┤
│                                     │
│  🏠 Home Tab                        │
│    ├─ Challenge of the Day         │
│    ├─ Quick Actions                │
│    └─ Recent Sessions              │
│                                     │
│  📊 Progress Tab                    │
│    ├─ Statistics                   │
│    ├─ Skill Progress               │
│    └─ Achievements                 │
│                                     │
│  📹 Record Screen                   │
│    ├─ Camera View                  │
│    ├─ Recording Controls           │
│    └─ Tips Overlay                 │
│                                     │
│  🔍 Analysis Screen                 │
│    ├─ Performance Score            │
│    ├─ Skill Breakdown              │
│    ├─ Areas for Improvement        │
│    └─ Recommended Drills           │
│                                     │
│  💪 Training Plan Screen            │
│    ├─ Weekly Schedule              │
│    ├─ Daily Exercises              │
│    └─ Progress Tracking            │
│                                     │
└─────────────────────────────────────┘
```

---

## 🎨 What You Get

### ✅ Implemented Features
- 📹 **Video Recording** with camera controls
- 🤖 **AI Analysis** via Claude Vision API
- 📊 **Performance Scoring** (0-10 scale)
- 🎯 **Skill Breakdowns** for 4 key areas
- 💡 **Weakness Detection** with severity levels
- 🏋️ **Drill Recommendations** personalized to you
- 📅 **7-Day Training Plans** with detailed exercises
- 📈 **Progress Tracking** with statistics
- 🏆 **Challenge System** for motivation
- 🎨 **Beautiful Dark Theme** matching mockups

---

## 🔑 Key Files

| File | Purpose |
|------|---------|
| `app/(tabs)/index.tsx` | Home screen |
| `app/record.tsx` | Video recording |
| `app/analysis.tsx` | Analysis results |
| `app/training-plan.tsx` | Training plans |
| `app/(tabs)/explore.tsx` | Progress tracking |
| `services/claude-api.ts` | AI integration |
| `config/api.ts` | Configuration |
| `constants/theme.ts` | Design theme |

---

## ⚙️ Configuration

### Mock Mode (Default - No API Key Needed)
Perfect for testing UI/UX without Claude API:

```typescript
// config/api.ts
export const API_CONFIG = {
  ENABLE_MOCK_ANALYSIS: true, // ✅ Already set
  // ... rest of config
};
```

### Real API Mode (When Ready)
1. Get API key from [console.anthropic.com](https://console.anthropic.com/)
2. Update `config/api.ts`:
```typescript
export const API_CONFIG = {
  CLAUDE_API_KEY: 'sk-ant-api03-xxxxx', // Your key here
  ENABLE_MOCK_ANALYSIS: false,
};
```

---

## 🎯 Test Workflow

1. **Home Screen**
   - See "Challenge of the Day"
   - Tap "Record Challenge" button

2. **Recording**
   - Grant camera permissions
   - Tap red button to record
   - Record for 10-30 seconds
   - Tap to stop

3. **Analysis**
   - Wait 3 seconds (loading animation)
   - See performance score
   - Review skill breakdowns
   - Check improvement areas
   - View drill recommendations

4. **Training Plan**
   - Tap "Create Training Plan"
   - See 7-day schedule
   - Explore daily exercises
   - Track completion

5. **Progress**
   - Go to Progress tab
   - View statistics
   - See skill trends
   - Check achievements

---

## 🛠 Troubleshooting

### Issue: Camera won't open
**Fix**: 
- Grant permissions in Settings
- Restart app
- Use physical device (simulator has limitations)

### Issue: App won't start
**Fix**:
```bash
rm -rf node_modules
npm install
npx expo start -c
```

### Issue: Can't see changes
**Fix**: Press `r` in terminal to reload

### Issue: Metro bundler error
**Fix**: 
```bash
killall node
npm start
```

---

## 📚 Documentation

- **SETUP.md** - Detailed setup instructions
- **README.md** - Full feature documentation
- **FEATURES.md** - Complete feature specifications
- **This file** - Quick reference

---

## 🎨 Theme Colors (from mockups)

```typescript
Primary: #4169E1   (Royal Blue)
Secondary: #5B7FFF (Bright Blue)
Accent: #3D5CFF    (Deep Blue)
Background: #000000 (Black)
Success: #10B981   (Green)
Warning: #F59E0B   (Amber)
Error: #EF4444     (Red)
```

---

## 📱 Screens Implemented

- ✅ Home Screen with Challenge Card
- ✅ Video Recording Screen
- ✅ Analysis Results Screen
- ✅ Training Plan Screen
- ✅ Progress Tracking Screen
- ✅ Tab Navigation

---

## 🚀 Next Steps

1. ✅ Test with mock data
2. ⬜ Add real API key
3. ⬜ Record actual climbing video
4. ⬜ Customize training plans
5. ⬜ Add more drills
6. ⬜ Implement Phase 2 features

---

## 💻 Development Commands

```bash
npm start          # Start dev server
npm run ios        # Run on iOS
npm run android    # Run on Android
npm run lint       # Check code quality
```

---

## 🎯 Pro Tips

- **Recording**: Side view, 6-10 feet away
- **Lighting**: Natural or bright gym lighting
- **Duration**: 10-60 seconds optimal
- **Testing**: Use mock mode first
- **Feedback**: Videos improve AI accuracy

---

## 📞 Need Help?

1. Check SETUP.md for detailed instructions
2. Review README.md for feature docs
3. Enable mock mode for offline testing
4. Check console for error messages

---

**Ready to Break Your Beta?** 🧗‍♂️

Start with: `npm start`

---

*BetaBreak v1.0.0 - Your AI Climbing Coach*



