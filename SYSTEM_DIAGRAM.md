# 🎬 BetaBreak Pose Detection - Visual System Diagram

## Complete Analysis Flow

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                    USER UPLOADS/RECORDS VIDEO                 ┃
┃                          📹 video.mp4                         ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
                                ↓
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ STAGE 1: FRAME EXTRACTION (10-40%)                            ┃
┃ ────────────────────────────────────────────────────────────  ┃
┃ ⚙️ extractVideoFrames()                                       ┃
┃                                                                ┃
┃ Input:   video.mp4, startTime=0s, endTime=60s, fps=1         ┃
┃ Process: Extract 1 frame/second → 60 frames total            ┃
┃ Output:  [Frame1, Frame2, ... Frame60]                       ┃
┃                                                                ┃
┃ Frame Structure:                                               ┃
┃ {                                                             ┃
┃   frameNumber: 1,                                             ┃
┃   timestamp: 0.5,                                             ┃
┃   base64: "iVBORw0KGgoAAAANSUhEUg...",                        ┃
┃   poseData: null  // Not yet detected                        ┃
┃ }                                                             ┃
┃                                                                ┃
┃ Progress: "Extracting frames (15/60)..." [████░░░░░░] 25%    ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
                                ↓
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ STAGE 2: POSE DETECTION (40-50%)                              ┃
┃ ────────────────────────────────────────────────────────────  ┃
┃ ⚙️ mockPoseDetection() → Will use MediaPipe Pose in future   ┃
┃                                                                ┃
┃ For each frame:                                                ┃
┃   1. Detect 12 body joints                                    ┃
┃   2. Calculate 7 key angles                                   ┃
┃   3. Store in poseData                                        ┃
┃                                                                ┃
┃ Detected Joints (x, y coordinates):                           ┃
┃                                                                ┃
┃      🙆 left_shoulder ─────────────────── right_shoulder 🙆  ┃
┃           │                                     │             ┃
┃      💪 left_elbow ───────────────────── right_elbow 💪       ┃
┃           │                                     │             ┃
┃      🖐️ left_wrist ─────────────────────── right_wrist 🖐️  ┃
┃           │                                     │             ┃
┃      🍑 left_hip ──────────────────────── right_hip 🍑        ┃
┃           │                                     │             ┃
┃      🦵 left_knee ────────────────────── right_knee 🦵         ┃
┃           │                                     │             ┃
┃      👟 left_ankle ───────────────────── right_ankle 👟       ┃
┃                                                                ┃
┃ Calculated Angles:                                             ┃
┃   hip_angle:         125° ✅ (optimal: 100-140°)             ┃
┃   left_knee_angle:    95° ✅                                  ┃
┃   right_knee_angle:  110° ✅                                  ┃
┃   left_elbow_angle:  145° ✅                                  ┃
┃   right_elbow_angle: 135° ✅                                  ┃
┃   body_lean_angle:    15° ✅ (optimal: 5-20°)                ┃
┃                                                                ┃
┃ Progress: "Detecting body pose..." [██████░░░░] 45%           ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
                                ↓
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ STAGE 3: VALIDATION (50-60%)                                  ┃
┃ ────────────────────────────────────────────────────────────  ┃
┃ ⚙️ validatePoseDetection()                                    ┃
┃                                                                ┃
┃ Check: Are enough frames successfully detected?                ┃
┃                                                                ┃
┃ Success Rate: 58/60 frames = 96.7% ✅                         ┃
┃ Threshold: Must be >50%                                       ┃
┃                                                                ┃
┃ ✅ PASS - Continue to AI analysis                             ┃
┃                                                                ┃
┃ ❌ FAIL - Show error:                                         ┃
┃    "Unable to detect body position clearly.                   ┃
┃     Try recording with better lighting or                     ┃
┃     a clearer side angle."                                    ┃
┃                                                                ┃
┃ Progress: "Validating pose data..." [███████░░░] 55%          ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
                                ↓
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ STAGE 4: GEMINI AI ANALYSIS (60-100%)                         ┃
┃ ────────────────────────────────────────────────────────────  ┃
┃ ⚙️ analyzeClimbingVideo() → Gemini 2.0 Flash                 ┃
┃                                                                ┃
┃ Payload to Gemini:                                             ┃
┃                                                                ┃
┃ 1️⃣ Enhanced Prompt:                                           ┃
┃    "You are analyzing climbing video with:                    ┃
┃     - Visual frames                                           ┃
┃     - Pose detection data including joint angles              ┃
┃                                                                ┃
┃     Pose Data (per frame):                                    ┃
┃     {                                                         ┃
┃       frame: 5,                                               ┃
┃       time: "2.5s",                                           ┃
┃       angles: {                                               ┃
┃         hip_angle: 125,                                       ┃
┃         left_knee_angle: 95,                                  ┃
┃         body_lean_angle: 15                                   ┃
┃       }                                                       ┃
┃     }                                                         ┃
┃     ...                                                       ┃
┃                                                                ┃
┃     Analyze using BOTH visual + calculated metrics."          ┃
┃                                                                ┃
┃ 2️⃣ Frame Images (base64):                                     ┃
┃    [img1, img2, img3, ..., img60]                            ┃
┃                                                                ┃
┃ Gemini Response:                                               ┃
┃ {                                                             ┃
┃   "overallScore": 8.2,                                        ┃
┃   "completionMessage": "Your hip compression of 125° and      ┃
┃       body lean of 15° show excellent technique.",           ┃
┃   "skillBreakdowns": [...],                                  ┃
┃   "strengths": [                                             ┃
┃     {                                                         ┃
┃       "title": "Optimal Hip Positioning",                    ┃
┃       "description": "Your hip angle of 125° is ideal for    ┃
┃           compression moves. Maintain this positioning."     ┃
┃     }                                                         ┃
┃   ],                                                         ┃
┃   "areasForImprovement": [...]                              ┃
┃ }                                                             ┃
┃                                                                ┃
┃ Progress: "Analyzing with AI..." [█████████░] 85%             ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
                                ↓
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ FINAL: DISPLAY RESULTS                                         ┃
┃ ────────────────────────────────────────────────────────────  ┃
┃                                                                ┃
┃  ╔═══════════════════════════════════════════════════════╗   ┃
┃  ║              📊 CLIMBING ANALYSIS                      ║   ┃
┃  ╠═══════════════════════════════════════════════════════╣   ┃
┃  ║                                                         ║   ┃
┃  ║              ⭐ BETA SCORE: 8.2 / 10 ⭐              ║   ┃
┃  ║                                                         ║   ┃
┃  ║  "Your hip compression of 125° and body lean of 15°   ║   ┃
┃  ║   show excellent technique."                           ║   ┃
┃  ║                                                         ║   ┃
┃  ╠═══════════════════════════════════════════════════════╣   ┃
┃  ║  SKILL BREAKDOWN                                       ║   ┃
┃  ║  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━    ║   ┃
┃  ║  👣 Footwork:         8.5/10  ████████░░             ║   ┃
┃  ║  🖐️ Hand Placement:   7.8/10  ███████░░░             ║   ┃
┃  ║  🧍 Body Position:     8.9/10  █████████░             ║   ┃
┃  ║  ⚡ Efficiency:        7.6/10  ███████░░░             ║   ┃
┃  ╠═══════════════════════════════════════════════════════╣   ┃
┃  ║  ✅ WHAT YOU'RE DOING WELL                            ║   ┃
┃  ║  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━    ║   ┃
┃  ║  🏆 Optimal Hip Positioning                           ║   ┃
┃  ║     Your hip angle of 125° is ideal for compression   ║   ┃
┃  ║     moves. Maintain this positioning.                 ║   ┃
┃  ║                                                         ║   ┃
┃  ║  🏆 Excellent Body Lean                               ║   ┃
┃  ║     Your 15° body lean keeps your center of mass     ║   ┃
┃  ║     close to the wall for better stability.           ║   ┃
┃  ╠═══════════════════════════════════════════════════════╣   ┃
┃  ║  ⚠️ AREAS FOR IMPROVEMENT                             ║   ┃
┃  ║  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━    ║   ┃
┃  ║  ⚡ Knee Bend Asymmetry (Medium)                      ║   ┃
┃  ║     Your left knee (95°) and right knee (110°)       ║   ┃
┃  ║     show a 15° difference. Work on more symmetrical   ║   ┃
┃  ║     loading for better balance.                       ║   ┃
┃  ╚═══════════════════════════════════════════════════════╝   ┃
┃                                                                ┃
┃  [📈 View Progress]  [💪 Create Training Plan]                ┃
┃                                                                ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

## Data Flow Diagram

```
                      ┌─────────────┐
                      │   VIDEO     │
                      │   INPUT     │
                      └──────┬──────┘
                             │
                ┌────────────┴────────────┐
                │                         │
          ┌─────▼─────┐           ┌─────▼─────┐
          │  FRAME    │           │  FRAME    │
          │ EXTRACTOR │    ...    │ EXTRACTOR │
          └─────┬─────┘           └─────┬─────┘
                │                       │
                └───────────┬───────────┘
                            │
                    ┌───────▼────────┐
                    │  60 FRAMES     │
                    │  (base64 imgs) │
                    └───────┬────────┘
                            │
                ┌───────────┴───────────┐
                │                       │
          ┌─────▼─────┐           ┌─────▼─────┐
          │   POSE    │           │   POSE    │
          │ DETECTION │    ...    │ DETECTION │
          │ (per frm) │           │ (per frm) │
          └─────┬─────┘           └─────┬─────┘
                │                       │
                │  Joints + Angles      │
                └───────────┬───────────┘
                            │
                    ┌───────▼────────┐
                    │  VALIDATION    │
                    │  >50% success? │
                    └───┬────────┬───┘
                        │        │
                     YES│        │NO
                        │        │
                        │    ┌───▼────┐
                        │    │ ERROR  │
                        │    └────────┘
                        │
                ┌───────▼────────┐
                │  FORMAT DATA   │
                │  for Gemini    │
                └───────┬────────┘
                        │
        ┌───────────────┴────────────────┐
        │                                 │
  ┌─────▼──────┐                  ┌──────▼──────┐
  │  FRAMES    │                  │  POSE JSON  │
  │  (images)  │                  │  (angles)   │
  └─────┬──────┘                  └──────┬──────┘
        │                                 │
        └───────────────┬─────────────────┘
                        │
                ┌───────▼────────┐
                │  GEMINI API    │
                │  AI ANALYSIS   │
                └───────┬────────┘
                        │
                ┌───────▼────────┐
                │  PARSE JSON    │
                │  RESPONSE      │
                └───────┬────────┘
                        │
                ┌───────▼────────┐
                │  SAVE TO       │
                │  HISTORY       │
                └───────┬────────┘
                        │
                ┌───────▼────────┐
                │  DISPLAY       │
                │  RESULTS       │
                └────────────────┘
```

## Technology Stack

```
┌─────────────────────────────────────────────────────────────┐
│                     REACT NATIVE APP                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │  UI LAYER (app/analysis.tsx)                       │    │
│  │  • Progress bar & status messages                  │    │
│  │  • Loading indicators with steps                   │    │
│  │  • Results display                                 │    │
│  └────────────────┬───────────────────────────────────┘    │
│                   │                                         │
│  ┌────────────────▼───────────────────────────────────┐    │
│  │  SERVICE LAYER                                      │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │ pose-detection.ts                            │  │    │
│  │  │ • extractVideoFrames()                       │  │    │
│  │  │ • calculateJointAngles()                     │  │    │
│  │  │ • validatePoseDetection()                    │  │    │
│  │  │ • mockPoseDetection()                        │  │    │
│  │  └──────────────────┬───────────────────────────┘  │    │
│  │                     │                               │    │
│  │  ┌──────────────────▼───────────────────────────┐  │    │
│  │  │ gemini-api.ts                                │  │    │
│  │  │ • analyzeClimbingVideo()                     │  │    │
│  │  │ • createEnhancedPrompt()                     │  │    │
│  │  │ • formatPoseDataForGemini()                  │  │    │
│  │  └──────────────────┬───────────────────────────┘  │    │
│  └────────────────────────────────────────────────────┘    │
│                        │                                    │
│  ┌────────────────────▼───────────────────────────────┐    │
│  │  EXTERNAL DEPENDENCIES                              │    │
│  │  • expo-video-thumbnails (frame extraction)         │    │
│  │  • expo-file-system (file I/O)                      │    │
│  │  • @google/generative-ai (Gemini API)               │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   GEMINI API    │
                    │   (Cloud)       │
                    └─────────────────┘
```

---

**Built for BetaBreak** | Pose Detection Pipeline v1.0 | January 2026

