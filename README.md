# 🧗 BetaBreak - AI Climbing Technique Analysis App

BetaBreak is a React Native mobile app that uses Claude AI's vision API to analyze climbing technique from video recordings and provide personalized feedback and training recommendations.

## 🎯 Features

### ✅ MVP Phase 1 (Current)
- **Video Recording**: Record climbing sessions directly from the app with camera controls
- **AI Analysis**: Send video frames to Claude API for technique analysis
- **Performance Scoring**: Get a 0-10 score based on overall technique
- **Skill Breakdown**: Detailed analysis of:
  - Footwork precision and placement
  - Hand placement and grip technique
  - Body positioning and balance
  - Movement efficiency
- **Weakness Identification**: Specific areas for improvement with severity levels
- **Drill Recommendations**: Targeted exercises to address weaknesses
- **Training Plans**: Personalized weekly training schedules
- **Progress Tracking**: Monitor improvement over time

## 🚀 Getting Started

### Prerequisites
- Node.js (v20.16.0 or higher recommended)
- npm or yarn
- Expo CLI
- iOS Simulator (Mac) or Android Emulator
- Claude API key from [Anthropic](https://console.anthropic.com/)

### Installation

1. **Install dependencies**
```bash
npm install
```

2. **Configure Claude API**

Set your Claude API key in `config/api.ts`:
```typescript
export const API_CONFIG = {
  CLAUDE_API_KEY: 'your-api-key-here',
  // ... other config
};
```

Or set it as an environment variable:
```bash
export EXPO_PUBLIC_CLAUDE_API_KEY="your-api-key-here"
```

3. **Start the development server**
```bash
npm start
```

4. **Run on your device**
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app for physical device

## 📱 App Structure

```
app/
├── (tabs)/
│   ├── index.tsx          # Home screen with challenges
│   ├── explore.tsx        # Progress tracking
│   └── _layout.tsx        # Tab navigation
├── record.tsx             # Video recording screen
├── analysis.tsx           # Analysis results screen
├── training-plan.tsx      # Training plan screen
└── _layout.tsx            # Root layout

services/
└── claude-api.ts          # Claude API integration

config/
└── api.ts                 # API configuration

constants/
└── theme.ts               # App theme colors
```

## 🎨 Design

The app features a modern dark theme with blue gradient accents:
- Primary Blue: `#4169E1`
- Secondary Blue: `#5B7FFF`
- Accent Blue: `#3D5CFF`
- Dark Background: `#000000`

## 🔌 API Integration

### Claude Vision API

The app uses Claude 3.5 Sonnet for video analysis:

```typescript
import { analyzeClimbingVideo } from '@/services/claude-api';

const result = await analyzeClimbingVideo(videoUri);
```

The API analyzes:
1. **Technical Execution**: Form, technique, efficiency
2. **Body Mechanics**: Positioning, balance, movement flow
3. **Specific Techniques**: Flagging, drop knees, heel hooks, etc.
4. **Overall Performance**: Holistic assessment with scoring

### Mock Mode

For development without a Claude API key, the app runs in mock mode (set in `config/api.ts`):
```typescript
ENABLE_MOCK_ANALYSIS: true
```

This returns realistic sample data for testing the UI/UX.

## 📋 Usage

### Recording a Climbing Session

1. Tap "Record Challenge" or go to the video recording screen
2. Grant camera and microphone permissions
3. Position your phone to capture full body movement
4. Tap the record button to start
5. Tap again to stop recording
6. Choose to analyze the video or record another

### Viewing Analysis

1. After recording, tap "Analyze Video"
2. Wait for the AI to process your video (3-5 seconds)
3. Review your:
   - Overall performance score
   - Skill breakdowns
   - Areas for improvement
   - Recommended drills
4. Create a personalized training plan

### Training Plans

1. From the analysis screen, tap "Create Training Plan"
2. View your personalized weekly schedule
3. Track completion for each day
4. Access exercise details and instructions

## 🔒 Permissions

The app requires:
- **Camera**: Record climbing videos
- **Microphone**: Audio recording
- **Photo Library**: Save and access videos

## 🛠 Development

### Key Dependencies
- `expo` - React Native framework
- `expo-camera` - Camera functionality
- `expo-av` - Video playback
- `expo-linear-gradient` - Gradient UI effects
- `@anthropic-ai/sdk` - Claude API client

### Adding Features

1. Create new screens in `app/` directory
2. Add routes using Expo Router file-based routing
3. Update navigation in `app/(tabs)/_layout.tsx`
4. Extend API services in `services/`

## 📊 Future Enhancements

### Phase 2
- [ ] Video upload from gallery
- [ ] Multiple video comparison
- [ ] Social features (share sessions)
- [ ] Coach mode (for trainers)
- [ ] Offline analysis caching

### Phase 3
- [ ] 3D body tracking visualization
- [ ] AR overlay for technique correction
- [ ] Community challenges
- [ ] Integration with climbing gyms
- [ ] Wearable device integration

## 🐛 Troubleshooting

### Camera not working
- Ensure camera permissions are granted in Settings
- Restart the app after granting permissions

### API errors
- Verify your Claude API key is correct
- Check your internet connection
- Enable mock mode for offline testing

### Build errors
- Clear cache: `npx expo start -c`
- Reinstall dependencies: `rm -rf node_modules && npm install`

## 📝 License

This project is private and proprietary.

## 🤝 Contributing

This is a personal project, but suggestions and feedback are welcome!

## 📧 Contact

For questions or feedback about BetaBreak, please contact the development team.

---

**Note**: This app is for educational and training purposes. Always climb safely and consider working with a professional coach for personalized instruction.

## 🎓 Credits

- UI Design inspired by modern fitness apps
- Claude AI by Anthropic for vision analysis
- Built with React Native and Expo

Happy Climbing! 🧗‍♂️🧗‍♀️
