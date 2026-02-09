import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  Animated,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as MediaLibrary from 'expo-media-library';
import { Colors } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { validateVideoLength } from '@/utils/videoValidation';

export default function RecordScreen() {
  const router = useRouter();
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const cameraRef = useRef<CameraView>(null);
  const recordingInterval = useRef<NodeJS.Timeout | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const recordingPromise = useRef<Promise<any> | null>(null); // MOVED HERE - must be before any conditional returns

  useEffect(() => {
    if (isRecording) {
      // Start pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Start recording timer
      recordingInterval.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } else {
      pulseAnim.setValue(1);
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
      }
    }

    return () => {
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
      }
    };
  }, [isRecording]);

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <LinearGradient
            colors={[Colors.dark.primary, Colors.dark.glow]}
            style={styles.permissionIconBg}
          >
            <Ionicons name="camera" size={48} color="#FFFFFF" />
          </LinearGradient>
          <Text style={styles.permissionTitle}>Camera Access Required</Text>
          <Text style={styles.permissionMessage}>
            BetaBreak needs access to your camera to record climbing videos for AI analysis.
          </Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <LinearGradient
              colors={[Colors.dark.primary, Colors.dark.glow, Colors.dark.secondary]}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.buttonText}>Grant Permission</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleRecording = async () => {
    if (isRecording) {
      // Stop recording
      console.log('Stopping recording...');
      setIsRecording(false);
      setRecordingDuration(0);
      
      if (cameraRef.current && recordingPromise.current) {
        try {
          // Store the promise and clear the ref immediately to prevent issues
          const videoPromise = recordingPromise.current;
          recordingPromise.current = null;
          
          // Stop the recording (synchronous method)
          cameraRef.current.stopRecording();
          
          // Wait for the recording promise to resolve with the video object
          const video = await videoPromise;
          console.log('Recording stopped. Video URI:', video.uri);
          
          if (video && video.uri) {
            // Save to media library for user's records
            let finalUri = video.uri;
            if (mediaPermission?.granted) {
              try {
                const asset = await MediaLibrary.createAssetAsync(video.uri);
                console.log('Video saved to library, asset:', asset.uri);
                // Use the asset URI which is more reliable for analysis
                finalUri = asset.uri;
              } catch (saveError) {
                console.warn('Failed to save to library, using cache URI:', saveError);
                // Continue with cache URI if save fails
              }
            }
            
            // Validate video length before proceeding
            const isValid = await validateVideoLength(finalUri);
            
            if (isValid) {
              // Navigate directly to analysis (same workflow as upload button)
              console.log('Navigating to analysis with URI:', finalUri);
              router.push({
                pathname: '/analysis',
                params: { videoUri: finalUri }
              });
            }
            // If not valid, validateVideoLength already showed the error alert
          }
        } catch (error) {
          console.error('Error stopping recording:', error);
          recordingPromise.current = null; // Clear the promise on error
          Alert.alert('Error', 'Failed to stop recording. Please try again.');
        }
      } else {
        // Handle case where recording wasn't actually started
        console.log('No active recording found');
        Alert.alert('Error', 'No active recording found. Please try recording again.');
      }
    } else {
      // Start recording
      if (!mediaPermission?.granted) {
        const result = await requestMediaPermission();
        if (!result?.granted) {
          Alert.alert('Permission Required', 'Media library access is needed to save videos.');
          return;
        }
      }
      
      console.log('Starting recording...');
      setIsRecording(true);
      
      if (cameraRef.current) {
        try {
          // Start recording and store the promise
          recordingPromise.current = cameraRef.current.recordAsync({ maxDuration: 300 }); // 5 min max
          console.log('Recording started');
        } catch (error) {
          console.error('Error starting recording:', error);
          setIsRecording(false);
          recordingPromise.current = null;
          Alert.alert('Error', 'Failed to start recording. Please try again.');
        }
      } else {
        setIsRecording(false);
        Alert.alert('Error', 'Camera not ready. Please try again.');
      }
    }
  };

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <CameraView 
        style={styles.camera} 
        facing={facing}
        ref={cameraRef}
        mode="video"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => router.back()}
          >
            <Ionicons name="close" size={28} color="#FFFFFF" />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Record Climbing Session</Text>
            {isRecording && (
              <View style={styles.recordingIndicator}>
                <View style={styles.recordingDot} />
                <Text style={styles.recordingTime}>{formatDuration(recordingDuration)}</Text>
              </View>
            )}
          </View>

          <TouchableOpacity 
            style={styles.headerButton}
            onPress={toggleCameraFacing}
          >
            <Ionicons name="camera-reverse" size={28} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Recording Tips */}
        {!isRecording && (
          <View style={styles.tipsContainer}>
            <LinearGradient
              colors={['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.4)']}
              style={styles.tipsGradient}
            >
              <Text style={styles.tipsTitle}>📹 Recording Tips</Text>
              <Text style={styles.tipText}>• Videos should be under 60 seconds</Text>
              <Text style={styles.tipText}>• Keep the camera steady</Text>
              <Text style={styles.tipText}>• Capture full body movement</Text>
              <Text style={styles.tipText}>• Ensure good lighting</Text>
              <Text style={styles.tipText}>• Record from the side view</Text>
            </LinearGradient>
          </View>
        )}

        {/* Bottom Controls */}
        <View style={styles.controls}>
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.controlsGradient}
          >
            {/* Grid Overlay Toggle */}
            <View style={styles.controlsTop}>
              <TouchableOpacity style={styles.controlOption}>
                <Ionicons name="grid-outline" size={24} color="#FFFFFF" />
                <Text style={styles.controlLabel}>Grid</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.controlOption}>
                <Ionicons name="flash-off-outline" size={24} color="#FFFFFF" />
                <Text style={styles.controlLabel}>Flash</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.controlOption}>
                <Ionicons name="timer-outline" size={24} color="#FFFFFF" />
                <Text style={styles.controlLabel}>Timer</Text>
              </TouchableOpacity>
            </View>

            {/* Record Button */}
            <View style={styles.recordButtonContainer}>
              <TouchableOpacity 
                style={styles.uploadButton}
                onPress={() => {
                  Alert.alert('Upload Video', 'This feature will allow you to upload existing videos from your library.');
                }}
              >
                <Ionicons name="images-outline" size={28} color="#FFFFFF" />
              </TouchableOpacity>

              <Animated.View style={{ transform: [{ scale: isRecording ? pulseAnim : 1 }] }}>
                <TouchableOpacity
                  style={[
                    styles.recordButton,
                    isRecording && styles.recordButtonActive
                  ]}
                  onPress={toggleRecording}
                >
                  <View style={[
                    styles.recordButtonInner,
                    isRecording && styles.recordButtonInnerActive
                  ]} />
                </TouchableOpacity>
              </Animated.View>

              <View style={styles.uploadButton} />
            </View>
          </LinearGradient>
        </View>
      </CameraView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  camera: {
    flex: 1,
  },
  message: {
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 16,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  permissionIconBg: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.dark.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 12,
  },
  permissionTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 24,
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  permissionMessage: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  permissionButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    gap: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  backText: {
    color: Colors.dark.secondary,
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    marginRight: 6,
  },
  recordingTime: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  tipsContainer: {
    position: 'absolute',
    top: 140,
    left: 20,
    right: 20,
  },
  tipsGradient: {
    borderRadius: 16,
    padding: 16,
  },
  tipsTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  tipText: {
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 6,
    opacity: 0.9,
  },
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  controlsGradient: {
    paddingTop: 40,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  controlsTop: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 40,
    marginBottom: 30,
  },
  controlOption: {
    alignItems: 'center',
  },
  controlLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 4,
  },
  recordButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  uploadButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
  },
  recordButtonActive: {
    backgroundColor: '#EF4444',
  },
  recordButtonInner: {
    width: '100%',
    height: '100%',
    borderRadius: 34,
    backgroundColor: '#EF4444',
  },
  recordButtonInnerActive: {
    borderRadius: 8,
    width: 32,
    height: 32,
  },
});

