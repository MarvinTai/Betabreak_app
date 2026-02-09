import { Video, AVPlaybackStatus } from 'expo-av';
import { Alert } from 'react-native';

const MAX_VIDEO_DURATION = 60; // seconds

/**
 * Get video duration in seconds
 */
export async function getVideoDuration(videoUri: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = new Video({});
    
    video.loadAsync({ uri: videoUri }, {}, false)
      .then(() => {
        video.getStatusAsync().then((status: AVPlaybackStatus) => {
          if (status.isLoaded && status.durationMillis) {
            const durationSeconds = status.durationMillis / 1000;
            video.unloadAsync(); // Clean up
            resolve(durationSeconds);
          } else {
            reject(new Error('Could not get video duration'));
          }
        });
      })
      .catch((error) => {
        reject(error);
      });
  });
}

/**
 * Validate video duration is within acceptable limits
 * Returns true if valid, shows alert and returns false if invalid
 */
export async function validateVideoLength(videoUri: string): Promise<boolean> {
  try {
    const duration = await getVideoDuration(videoUri);
    
    if (duration > MAX_VIDEO_DURATION) {
      Alert.alert(
        'Video Too Long',
        `Video must be ${MAX_VIDEO_DURATION} seconds or less. Please trim your video to show just your climb and try again.`,
        [{ text: 'OK' }]
      );
      return false;
    }
    
    return true;
  } catch (error) {
    // If we can't determine duration, allow it to proceed silently
    // The analysis will handle any issues
    return true;
  }
}

export { MAX_VIDEO_DURATION };



