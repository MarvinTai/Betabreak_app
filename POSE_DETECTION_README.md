# 🤖 Pose Detection Pipeline for BetaBreak

## Overview

This document describes the new pose detection pipeline integrated into the BetaBreak climbing analysis system. The pipeline extracts body pose data from climbing videos before sending to Gemini AI for enhanced technique analysis.

## Architecture

### System Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    VIDEO ANALYSIS PIPELINE                  │
└─────────────────────────────────────────────────────────────┘

1. VIDEO INPUT (Upload/Record)
   ↓
2. FRAME EXTRACTION
   • Extract 1 frame per second (~30-60 frames for 60s video)
   • Generate thumbnails at specific timestamps
   • Convert frames to base64
   ↓
3. POSE DETECTION (Per Frame)
   • Detect 12 key joints (shoulders, elbows, wrists, hips, knees, ankles)
   • Calculate joint angles (hip, knee, elbow, ankle, body lean)
   • Store pose data with confidence scores
   ↓
4. VALIDATION
   • Check success rate (>50% of frames must have successful pose detection)
   • Display error if insufficient pose data
   ↓
5. GEMINI AI ANALYSIS
   • Send frame images + pose data JSON
   • AI analyzes using both visual + calculated metrics
   • Generate personalized feedback
   ↓
6. DISPLAY RESULTS
   • Show Beta Score, skill breakdowns, strengths, areas for improvement
   • Save to history with pose data insights
```

## Components

### 1. Pose Detection Service (`services/pose-detection.ts`)

#### Key Functions

**`extractVideoFrames()`**
- Extracts frames from video at specified intervals
- Parameters:
  - `videoUri`: Video file URI
  - `startTime`: Start time in seconds (default: 0)
  - `endTime`: End time in seconds (optional)
  - `targetFps`: Frames per second to extract (default: 1)
  - `onProgress`: Callback for progress updates
- Returns: Array of `FrameData` objects with timestamps and base64 images

**`calculateJointAngles()`**
- Calculates angles between joints using trigonometry
- Computes: hip angle, knee angles, elbow angles, ankle angles, body lean

**`mockPoseDetection()`**
- Simulates pose detection for development/testing
- Will be replaced with actual pose detection model

**`formatPoseDataForGemini()`**
- Formats pose data as JSON for Gemini API
- Includes frame number, timestamp, and calculated angles

**`validatePoseDetection()`**
- Validates that enough frames have successful pose detection
- Requires >50% success rate
- Returns validation result and error message if fails

#### Data Structures

```typescript
interface JointPosition {
  x: number;               // Normalized X coordinate (0-1)
  y: number;               // Normalized Y coordinate (0-1)
  confidence?: number;     // Detection confidence (0-1)
}

interface Joints {
  left_shoulder: JointPosition;
  right_shoulder: JointPosition;
  left_elbow: JointPosition;
  right_elbow: JointPosition;
  left_wrist: JointPosition;
  right_wrist: JointPosition;
  left_hip: JointPosition;
  right_hip: JointPosition;
  left_knee: JointPosition;
  right_knee: JointPosition;
  left_ankle: JointPosition;
  right_ankle: JointPosition;
}

interface JointAngles {
  hip_angle: number;           // Angle at hip joint
  left_knee_angle: number;     // Left knee bend angle
  right_knee_angle: number;    // Right knee bend angle
  left_elbow_angle: number;    // Left elbow angle
  right_elbow_angle: number;   // Right elbow angle
  left_ankle_angle: number;    // Left ankle angle
  right_ankle_angle: number;   // Right ankle angle
  body_lean_angle: number;     // Body deviation from vertical
}

interface PoseData {
  frame_number: number;
  timestamp: number;
  joints: Joints | null;
  angles: JointAngles | null;
  has_pose: boolean;
  error?: string;
}

interface FrameData {
  frameNumber: number;
  timestamp: number;
  base64: string;           // Frame image as base64
  poseData: PoseData | null;
}
```

### 2. Enhanced Gemini API Service (`services/gemini-api.ts`)

#### Key Updates

**`analyzeClimbingVideo()` - Enhanced Version**
- Now accepts `onProgress` callback parameter
- Integrates pose detection before AI analysis
- Progress tracking through 4 stages:
  1. Frame extraction (0-40%)
  2. Pose detection (40-50%)
  3. Validation (50-60%)
  4. AI analysis (60-100%)

**`createEnhancedClimbingAnalysisPrompt()`**
- New prompt that includes pose data context
- Instructs Gemini to analyze both visual + calculated angles
- References specific joint angles in feedback
- Example: "Your hip angle of 95° shows good compression"

#### Enhanced Analysis Focus

The AI now analyzes climbing technique using:

1. **Visual Information**
   - Hold types and placements
   - Movement patterns
   - Body positioning relative to wall

2. **Calculated Pose Data**
   - Hip angle (optimal: 100-140°)
   - Knee angles (optimal: varies by move)
   - Ankle angles (optimal: 90-110°)
   - Body lean (optimal: 5-20° for most moves)
   - Elbow positioning

### 3. Analysis Screen Updates (`app/analysis.tsx`)

#### New Features

**Progress Tracking**
- Real-time status messages
- Visual progress bar (0-100%)
- Step indicators with checkmarks
- Estimated completion time

**Loading States**
```
[10-40%] Extracting frames (X/Y)...
[40-50%] Detecting body pose...
[50-60%] Validating pose data...
[60-100%] Analyzing with AI...
```

**Enhanced Error Messages**
- Specific error for pose detection failure
- Guidance on improving lighting/angle
- Option to retry or use mock data

## Performance Optimization

### Frame Extraction
- **Target**: 1 frame per second
- **Maximum**: 60 frames (to avoid memory issues)
- **Quality**: 0.7 (balance between size and detail)

### Processing Time
- **Target**: <15 seconds for 60-second video
- **Breakdown**:
  - Frame extraction: 3-5 seconds
  - Pose detection: 2-4 seconds (mock/fast model)
  - Validation: <1 second
  - Gemini API: 5-10 seconds

### Memory Management
- Frames processed in sequence (not parallel)
- Temporary thumbnail files deleted immediately
- Base64 encoding done on-demand

## Error Handling

### Pose Detection Failures

**Individual Frame Failures**
- If a single frame fails pose detection, skip it and continue
- Log warning but don't stop the pipeline

**Insufficient Pose Data**
```
Error: "Unable to detect body position clearly in most frames. 
        Try recording with better lighting or a clearer side angle."
```
- Triggered when <50% of frames have successful pose detection
- User can retry or adjust recording conditions

### API Failures
- Fallback to mock data option
- Clear error messages with retry options
- Detailed logging for debugging

## Testing & Validation

### Current Implementation Status

✅ **Completed**
- Frame extraction with progress callbacks
- Pose data structure definitions
- Joint angle calculations
- Pose data formatting for Gemini
- Validation logic
- Progress UI with step indicators
- Enhanced Gemini prompt with pose context

⏳ **In Development (Mock Data)**
- Actual pose detection model integration
- Uses simulated pose data for now
- Ready for ML model swap-in

🔜 **Future Enhancements**
- Real-time pose detection using MediaPipe
- On-device pose estimation
- 3D pose reconstruction
- Advanced biomechanics analysis

### Testing the Pipeline

1. **Record or upload a climbing video**
2. **Observe progress indicators**:
   - Frame extraction counter
   - Pose detection step
   - Validation step
   - AI analysis step
3. **Check analysis results**:
   - Should reference specific angles in feedback
   - Pose data should inform skill scores

## Integration with ML Models

### Future: MediaPipe Pose

When ready to integrate real pose detection:

1. **Install TensorFlow.js** (when Expo/React Native support is stable)
```bash
npm install @tensorflow/tfjs-react-native @tensorflow-models/pose-detection
```

2. **Replace `mockPoseDetection()` in `services/pose-detection.ts`**:

```typescript
import * as poseDetection from '@tensorflow-models/pose-detection';

export async function detectPose(frames: FrameData[]): Promise<FrameData[]> {
  // Load MediaPipe Pose model
  const detectorConfig = {
    runtime: 'mediapipe',
    solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/pose',
  };
  const detector = await poseDetection.createDetector(
    poseDetection.SupportedModels.BlazePose,
    detectorConfig
  );

  // Process each frame
  for (const frame of frames) {
    try {
      // Convert base64 to image tensor
      const image = await base64ToImageTensor(frame.base64);
      
      // Detect pose
      const poses = await detector.estimatePoses(image);
      
      if (poses.length > 0) {
        const keypoints = poses[0].keypoints;
        frame.poseData = convertKeypointsToJoints(keypoints);
      }
    } catch (error) {
      console.warn(`Pose detection failed for frame ${frame.frameNumber}`);
      frame.poseData = null;
    }
  }

  return frames;
}
```

3. **Update `gemini-api.ts`** to use real detection:
```typescript
import { detectPose } from './pose-detection';

// Replace this line:
const framesWithPose = mockPoseDetection(rawFrames);

// With:
const framesWithPose = await detectPose(rawFrames);
```

## Troubleshooting

### Common Issues

**Issue**: "Unable to detect body position clearly"
- **Solution**: Ensure good lighting, clear side view angle, full body visible

**Issue**: Slow analysis (>30 seconds)
- **Solution**: Reduce frame count or video length, check network connection

**Issue**: API errors
- **Solution**: Verify Gemini API key in `config/api.ts`, check API quota

### Debug Logging

Enable detailed logs by checking the console:
```javascript
console.log('[Pose Detection] Starting frame extraction...');
console.log('[Pose Detection] Extracted X frames');
console.log('[Pose Detection] Pose detection success rate: X%');
```

## Conclusion

The pose detection pipeline provides BetaBreak with advanced biomechanical analysis capabilities, enabling more accurate and personalized climbing technique feedback. The modular design allows for easy integration of different pose detection models as technology improves.

---

**Next Steps:**
1. Test with various climbing videos
2. Gather user feedback on accuracy
3. Integrate real pose detection model
4. Refine joint angle thresholds based on climbing science
5. Add visualization overlay showing detected pose on video frames

