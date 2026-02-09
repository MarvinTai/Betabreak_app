/**
 * Frame Extraction Service
 * Extracts frames from video for visual analysis with Gemini Vision
 */

import * as FileSystem from 'expo-file-system/legacy';
import * as VideoThumbnails from 'expo-video-thumbnails';

export interface FrameData {
  frameNumber: number;
  timestamp: number;
  base64: string;
}


/**
 * Extract frames from video at specified intervals
 * @param videoUri - URI of the video file
 * @param startTime - Start time in seconds (default: 0)
 * @param endTime - End time in seconds (optional, defaults to video end)
 * @param targetFps - Target frames per second to extract (default: 1 = 1 frame per second)
 * @param onProgress - Callback for progress updates
 * @returns Array of frame data with timestamps
 */
export async function extractVideoFrames(
  videoUri: string,
  startTime: number = 0,
  endTime?: number,
  targetFps: number = 1,
  onProgress?: (current: number, total: number) => void
): Promise<FrameData[]> {
  try {
    console.log(`\n[Frame Extraction] Starting frame extraction...`);
    console.log(`[Frame Extraction] Video URI: ${videoUri}`);
    console.log(`[Frame Extraction] Time range: ${startTime}s - ${endTime || 'end'}s`);
    console.log(`[Frame Extraction] Target FPS: ${targetFps}`);

    // Get video info to determine duration
    const videoInfo = await FileSystem.getInfoAsync(videoUri);
    if (!videoInfo.exists) {
      throw new Error('Video file not found');
    }

    // Calculate the duration to analyze
    const videoDuration = endTime ? endTime - startTime : 60; // Default max 60 seconds
    const interval = 1 / targetFps; // Time between frames in seconds
    const totalFrames = Math.min(
      Math.floor(videoDuration * targetFps),
      60 // Max 60 frames to avoid memory issues
    );

    console.log(`[Frame Extraction] Extracting ${totalFrames} frames...`);

    const frames: FrameData[] = [];

    for (let i = 0; i < totalFrames; i++) {
      const timestamp = startTime + i * interval;

      try {
        // Extract frame at this timestamp
        const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
          time: timestamp * 1000, // Convert to milliseconds
          quality: 0.7, // Balance between quality and size
        });

        // Read frame as base64
        const base64 = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        // Clean up the temporary thumbnail file
        await FileSystem.deleteAsync(uri, { idempotent: true });

        frames.push({
          frameNumber: i + 1,
          timestamp: timestamp,
          base64: base64,
        });

        // Report progress
        if (onProgress) {
          onProgress(i + 1, totalFrames);
        }

        console.log(`[Frame Extraction] Extracted frame ${i + 1}/${totalFrames} @ ${timestamp.toFixed(2)}s`);
      } catch (error) {
        console.warn(`[Frame Extraction] Failed to extract frame ${i + 1}:`, error);
        // Continue with other frames
      }
    }

    console.log(`[Frame Extraction] Successfully extracted ${frames.length} frames`);
    return frames;
  } catch (error) {
    console.error('[Frame Extraction] Frame extraction error:', error);
    throw new Error(`Failed to extract video frames: ${error}`);
  }
}


