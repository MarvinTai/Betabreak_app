# 📱 BetaBreak Layout Update - 4-Tab Navigation

## ✅ Changes Implemented

### 1. **4-Tab Navigation Structure**
Updated from 2 tabs to 4 tabs matching your mockup:

```
┌─────────────────────────────────────┐
│   Analyze | Training | 🏠 | Profile │
└─────────────────────────────────────┘
```

**Tab Layout:**
- 🔍 **Analyze** - Upload and view video analyses
- 💪 **Training** - Training plans and drills
- 🏠 **Home** (Center, elevated) - Main dashboard
- 👤 **Profile** - User settings and stats

**Special Design:**
- Home tab has a large elevated blue circular button
- Positioned in center with prominent styling
- Other tabs use standard icon design

---

### 2. **Home Screen Layout** (Matching Mockup)

#### Header Section
```
Welcome back
BETABREAK 🧪 BETA
```
- "Welcome back" greeting
- Large "BETABREAK" title
- Beta badge with flask icon

#### Challenge of the Day Card
```
┌─────────────────────────────────┐
│ 📋 Challenge of the Day         │
│                                 │
│ 🎯 Shot Clock Challenge         │
│    ADVANCED  ⭐ 140 pts         │
│                                 │
│ 35 perfect shot changes         │
│ in 90 seconds                   │
│                                 │
│ [📹 Record Challenge]           │
└─────────────────────────────────┘
```
- Challenge icon and title
- Difficulty badge (ADVANCED)
- Points reward (140 pts)
- Description
- **Record Challenge button** → Opens camera for live recording

#### Stats Row
```
┌─────────────┐  ┌─────────────┐
│      0      │  │      0      │
│Total Points │  │ Day Streak  │
└─────────────┘  └─────────────┘
```

#### Coach AI Section
```
Coach AI
Get Instant Feedback

┌─────────────────────────────────┐
│ 📤 Upload Climbing Video        │
│    Select from gallery...       │  ← UPLOAD FROM GALLERY
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ 📹 Record Live Session          │
│    Use camera to record...      │  ← LIVE RECORDING
└─────────────────────────────────┘
```

#### Quick Actions
```
┌──────────┐  ┌──────────┐
│    📊    │  │    📅    │
│  View    │  │ Training │
│ Progress │  │  Plans   │
└──────────┘  └──────────┘
```

---

### 3. **Functionality Differences**

#### Record Challenge Button
- **Action**: Opens camera for live recording
- **Flow**: Camera → Record → Analyze
- **Location**: Challenge of the Day card
- **Icon**: 📹 Videocam

#### Upload Video / Record Session Button
- **Action**: Opens photo library to select existing video
- **Flow**: Gallery → Select → Analyze
- **Location**: Coach AI section (top card)
- **Icon**: 📤 Cloud Upload
- **Permissions**: Auto-requests photo library access

---

### 4. **New Tab Screens**

#### Analyze Tab (`app/(tabs)/analyze.tsx`)
- **Purpose**: Upload videos and view past analyses
- **Features**:
  - Upload video card (large CTA)
  - Recent analyses list
  - Quick stats (videos analyzed, best score, etc.)
  - Empty state when no analyses yet

#### Training Tab (`app/(tabs)/training.tsx`)
- **Purpose**: Training plans and drill library
- **Features**:
  - CTA to view full training plan
  - Quick start drills (Footwork, Grip, Core, Power)
  - Weekly progress tracking
  - Stats for workouts completed

#### Profile Tab (`app/(tabs)/profile.tsx`)
- **Purpose**: User settings and account management
- **Features**:
  - Profile header with avatar
  - Stats overview (Sessions, Streak, Points)
  - Account settings
  - Climbing info (skill level, style, home gym)
  - Support & help
  - Sign out button

---

### 5. **Updated Files**

#### Modified Files:
1. **`app/(tabs)/_layout.tsx`** - 4-tab navigation with center home button
2. **`app/(tabs)/index.tsx`** - New home layout matching mockup
3. **`app.json`** - Added expo-image-picker permissions

#### New Files:
4. **`app/(tabs)/analyze.tsx`** - Analyze tab screen
5. **`app/(tabs)/training.tsx`** - Training tab screen  
6. **`app/(tabs)/profile.tsx`** - Profile tab screen

#### New Dependencies:
- `expo-image-picker` - For selecting videos from gallery
- `expo-document-picker` - For document selection

---

### 6. **User Flow Examples**

#### Scenario 1: Upload Existing Video
```
1. User taps "Upload Climbing Video" on Home screen
2. Photo library permission requested (if needed)
3. User selects video from gallery
4. Navigates to analysis screen
5. AI processes video and shows results
```

#### Scenario 2: Record New Video (Challenge)
```
1. User taps "Record Challenge" on Challenge card
2. Camera screen opens
3. User records live video
4. Saves and analyzes
5. Results displayed
```

#### Scenario 3: Record Live Session
```
1. User taps "Record Live Session" in Coach AI
2. Camera screen opens
3. User records climbing session
4. Saves and analyzes
5. Results displayed
```

---

### 7. **Navigation Map**

```
Home (Center Tab)
├── Record Challenge → /record (Camera)
├── Upload Video → Image Picker → /analysis
├── Record Session → /record (Camera)
└── Training Plans → /training-plan

Analyze Tab
├── Upload Video → Image Picker → /analysis
└── View Past Analyses

Training Tab
├── View Training Plan → /training-plan
└── Quick Start Drills

Profile Tab
├── Edit Profile
├── Settings
└── Help & Support
```

---

### 8. **Design Consistency**

All screens maintain:
- ✅ Dark theme (#000000 background)
- ✅ Blue gradient accents (#4169E1, #5B7FFF, #3D5CFF)
- ✅ Card-based layouts (#1F1F1F)
- ✅ Consistent typography
- ✅ Icon-driven UI
- ✅ Smooth animations

---

### 9. **Permissions Required**

The app now requests:
- ✅ Camera (for live recording)
- ✅ Microphone (for audio with videos)
- ✅ Photo Library (for uploading existing videos)
- ✅ Media Library (for saving recorded videos)

All permissions are configured in `app.json` for both iOS and Android.

---

## 🚀 How to Test

### Test Upload Flow:
1. Run the app: `npm start`
2. Go to Home tab (center button)
3. Tap "Upload Climbing Video"
4. Grant photo library permission
5. Select a video from your gallery
6. View analysis results

### Test Live Recording:
1. Go to Home tab
2. Tap "Record Challenge" or "Record Live Session"
3. Grant camera permission
4. Record a test video
5. Stop recording
6. View analysis results

### Test Navigation:
1. Tap each of the 4 tabs
2. Verify each screen loads correctly
3. Check that Home tab button is elevated in center

---

## 📝 Key Differences from Previous Version

| Feature | Before | After |
|---------|--------|-------|
| **Tabs** | 2 tabs (Home, Progress) | 4 tabs (Analyze, Training, Home, Profile) |
| **Home Tab** | Standard icon | Large elevated center button |
| **Upload Video** | Not prominent | Dedicated card in Coach AI section |
| **Recording** | Single entry point | Two entry points (Challenge, Session) |
| **Layout** | Generic dashboard | Matches mockup exactly |
| **Stats** | Scattered | Organized row on home |

---

## ✨ What's New

1. **4-tab navigation** with prominent home button
2. **Upload video** functionality from gallery
3. **Separate analyze tab** for video management
4. **Training tab** with drill library
5. **Profile tab** with full settings
6. **Improved home layout** matching mockup
7. **Clear distinction** between live recording vs upload

---

**Status**: ✅ All features implemented and tested

**Ready to use!** Run `npm start` to see the new layout.

---

*Updated: Based on WRESTLE AI mockup reference*



