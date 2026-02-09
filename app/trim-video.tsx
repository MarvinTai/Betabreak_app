import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  Dimensions,
  ActivityIndicator,
  PanResponder,
} from 'react-native';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import * as FileSystem from 'expo-file-system/legacy';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TIMELINE_WIDTH = SCREEN_WIDTH - 80;
const HANDLE_WIDTH = 20;
const MAX_DURATION = 60; // 60 seconds max

export default function TrimVideoScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const videoUri = params.videoUri as string;
  
  const videoRef = useRef<Video>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoDuration, setVideoDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  
  // Trim selection state
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [selectedDuration, setSelectedDuration] = useState(0);
  
  // Dragging state
  const [isDraggingStart, setIsDraggingStart] = useState(false);
  const [isDraggingEnd, setIsDraggingEnd] = useState(false);

  useEffect(() => {
    if (!videoUri) {
      Alert.alert('Error', 'No video provided');
      router.back();
    }
  }, [videoUri]);

  useEffect(() => {
    setSelectedDuration(endTime - startTime);
  }, [startTime, endTime]);

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      if (isLoading) {
        const duration = (status.durationMillis || 0) / 1000;
        setVideoDuration(duration);
        
        // If video is under 60 seconds, skip to analysis
        if (duration <= MAX_DURATION) {
          console.log('Video is under 60 seconds, proceeding directly to analysis');
          router.replace({
            pathname: '/analysis',
            params: { 
              videoUri,
              startTime: 0,
              endTime: duration,
            }
          });
          return;
        }
        
        // Initialize trim selection to first 60 seconds
        setEndTime(Math.min(MAX_DURATION, duration));
        setIsLoading(false);
      }
      
      setCurrentTime((status.positionMillis || 0) / 1000);
      
      // Stop at end time if playing
      if (isPlaying && currentTime >= endTime) {
        videoRef.current?.pauseAsync();
        videoRef.current?.setPositionAsync(startTime * 1000);
        setIsPlaying(false);
      }
    }
  };

  const togglePlayPause = async () => {
    if (!videoRef.current) return;
    
    if (isPlaying) {
      await videoRef.current.pauseAsync();
      setIsPlaying(false);
    } else {
      // Start from startTime if not in range
      if (currentTime < startTime || currentTime >= endTime) {
        await videoRef.current.setPositionAsync(startTime * 1000);
      }
      await videoRef.current.playAsync();
      setIsPlaying(true);
    }
  };

  const seekTo = async (time: number) => {
    if (!videoRef.current) return;
    await videoRef.current.setPositionAsync(time * 1000);
    setCurrentTime(time);
  };

  // Create pan responder for start handle
  const startHandlePanResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      setIsDraggingStart(true);
      if (isPlaying) {
        videoRef.current?.pauseAsync();
        setIsPlaying(false);
      }
    },
    onPanResponderMove: (_, gestureState) => {
      const deltaTime = (gestureState.dx / TIMELINE_WIDTH) * videoDuration;
      const newStartTime = Math.max(0, Math.min(startTime + deltaTime, endTime - 1));
      
      // Don't allow selection longer than 60 seconds
      if (endTime - newStartTime <= MAX_DURATION) {
        setStartTime(newStartTime);
        seekTo(newStartTime);
      }
    },
    onPanResponderRelease: () => {
      setIsDraggingStart(false);
    },
  });

  // Create pan responder for end handle
  const endHandlePanResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      setIsDraggingEnd(true);
      if (isPlaying) {
        videoRef.current?.pauseAsync();
        setIsPlaying(false);
      }
    },
    onPanResponderMove: (_, gestureState) => {
      const deltaTime = (gestureState.dx / TIMELINE_WIDTH) * videoDuration;
      const newEndTime = Math.max(startTime + 1, Math.min(endTime + deltaTime, videoDuration));
      
      // Don't allow selection longer than 60 seconds
      if (newEndTime - startTime <= MAX_DURATION) {
        setEndTime(newEndTime);
      }
    },
    onPanResponderRelease: () => {
      setIsDraggingEnd(false);
    },
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleContinue = () => {
    if (selectedDuration > MAX_DURATION) {
      Alert.alert('Selection Too Long', `Please select a portion that is ${MAX_DURATION} seconds or less.`);
      return;
    }

    if (selectedDuration < 1) {
      Alert.alert('Selection Too Short', 'Please select at least 1 second of video.');
      return;
    }

    // Navigate to analysis with trim parameters
    router.push({
      pathname: '/analysis',
      params: { 
        videoUri,
        startTime: startTime.toFixed(2),
        endTime: endTime.toFixed(2),
      }
    });
  };

  const startPosition = (startTime / videoDuration) * TIMELINE_WIDTH;
  const endPosition = (endTime / videoDuration) * TIMELINE_WIDTH;
  const selectionWidth = endPosition - startPosition;
  const isValidSelection = selectedDuration > 0 && selectedDuration <= MAX_DURATION;

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.dark.primary} />
          <Text style={styles.loadingText}>Loading video...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.headerButton}
          onPress={() => router.back()}
        >
          <Ionicons name="close" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Trim Video</Text>
        
        <View style={styles.headerButton} />
      </View>

      {/* Instructions */}
      <View style={styles.instructionsContainer}>
        <Text style={styles.instructionsTitle}>
          Select the climbing portion
        </Text>
        <Text style={styles.instructionsText}>
          Choose up to {MAX_DURATION} seconds where you're actively climbing
        </Text>
      </View>

      {/* Video Preview */}
      <View style={styles.videoContainer}>
        <Video
          ref={videoRef}
          source={{ uri: videoUri }}
          style={styles.video}
          resizeMode={ResizeMode.CONTAIN}
          shouldPlay={false}
          isLooping={false}
          onPlaybackStatusUpdate={onPlaybackStatusUpdate}
        />
        
        {/* Play/Pause overlay */}
        <TouchableOpacity 
          style={styles.playButton}
          onPress={togglePlayPause}
        >
          <View style={styles.playButtonBg}>
            <Ionicons 
              name={isPlaying ? 'pause' : 'play'} 
              size={40} 
              color="#FFFFFF" 
            />
          </View>
        </TouchableOpacity>
      </View>

      {/* Timeline Scrubber */}
      <View style={styles.timelineContainer}>
        <View style={styles.timelineWrapper}>
          {/* Full timeline background */}
          <View style={styles.timelineBackground} />
          
          {/* Selected region */}
          <View 
            style={[
              styles.selectedRegion,
              {
                left: startPosition,
                width: selectionWidth,
              }
            ]}
          >
            <LinearGradient
              colors={[Colors.dark.primary, Colors.dark.glow, Colors.dark.secondary]}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
          </View>
          
          {/* Start handle */}
          <View
            style={[styles.handle, styles.startHandle, { left: startPosition - HANDLE_WIDTH / 2 }]}
            {...startHandlePanResponder.panHandlers}
          >
            <View style={styles.handleGrip} />
          </View>
          
          {/* End handle */}
          <View
            style={[styles.handle, styles.endHandle, { left: endPosition - HANDLE_WIDTH / 2 }]}
            {...endHandlePanResponder.panHandlers}
          >
            <View style={styles.handleGrip} />
          </View>
          
          {/* Current position indicator */}
          {currentTime >= startTime && currentTime <= endTime && (
            <View
              style={[
                styles.currentTimeIndicator,
                { left: (currentTime / videoDuration) * TIMELINE_WIDTH }
              ]}
            />
          )}
        </View>
        
        {/* Time labels */}
        <View style={styles.timeLabels}>
          <Text style={styles.timeLabel}>{formatTime(startTime)}</Text>
          <Text style={styles.timeLabel}>{formatTime(endTime)}</Text>
        </View>
      </View>

      {/* Duration Display */}
      <View style={styles.durationContainer}>
        <View style={[
          styles.durationCard,
          selectedDuration > MAX_DURATION && styles.durationCardError
        ]}>
          <Text style={styles.durationLabel}>Selected Duration</Text>
          <Text style={[
            styles.durationValue,
            selectedDuration > MAX_DURATION && styles.durationValueError
          ]}>
            {formatTime(selectedDuration)}
          </Text>
          {selectedDuration > MAX_DURATION && (
            <Text style={styles.errorText}>
              Must be {MAX_DURATION} seconds or less
            </Text>
          )}
        </View>
      </View>

      {/* Continue Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity 
          style={[
            styles.continueButton,
            !isValidSelection && styles.continueButtonDisabled
          ]}
          onPress={handleContinue}
          disabled={!isValidSelection}
        >
          <LinearGradient
            colors={
              isValidSelection
                ? [Colors.dark.primary, Colors.dark.glow, Colors.dark.secondary]
                : ['#444', '#444', '#444']
            }
            style={styles.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.continueButtonText}>
              Continue to Analysis
            </Text>
            <Ionicons name="arrow-forward" size={24} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: Colors.dark.textSecondary,
    fontSize: 16,
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.dark.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.dark.textPrimary,
    letterSpacing: 0.5,
  },
  instructionsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: Colors.dark.cardBackground,
    marginHorizontal: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.dark.textPrimary,
    marginBottom: 4,
  },
  instructionsText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    lineHeight: 20,
  },
  videoContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 0.75,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  playButton: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineContainer: {
    paddingHorizontal: 40,
    marginBottom: 20,
  },
  timelineWrapper: {
    height: 40,
    position: 'relative',
    justifyContent: 'center',
  },
  timelineBackground: {
    height: 8,
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 4,
    width: TIMELINE_WIDTH,
  },
  selectedRegion: {
    position: 'absolute',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  handle: {
    position: 'absolute',
    width: HANDLE_WIDTH,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  startHandle: {
    alignItems: 'flex-start',
  },
  endHandle: {
    alignItems: 'flex-end',
  },
  handleGrip: {
    width: 4,
    height: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  currentTimeIndicator: {
    position: 'absolute',
    width: 2,
    height: 16,
    backgroundColor: '#FFFFFF',
    zIndex: 5,
    marginTop: -4,
  },
  timeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  timeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.dark.textSecondary,
  },
  durationContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  durationCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.dark.primary,
  },
  durationCardError: {
    borderColor: Colors.dark.error,
  },
  durationLabel: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginBottom: 8,
  },
  durationValue: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.dark.primary,
    letterSpacing: 1,
  },
  durationValueError: {
    color: Colors.dark.error,
  },
  errorText: {
    fontSize: 14,
    color: Colors.dark.error,
    marginTop: 8,
    fontWeight: '600',
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  continueButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: Colors.dark.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  continueButtonDisabled: {
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 32,
    gap: 12,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});



