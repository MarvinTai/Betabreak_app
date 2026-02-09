import { Colors } from '@/constants/theme';
import { validateVideoLength } from '@/utils/videoValidation';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

export default function HomeScreen() {
  const router = useRouter();

  const handleUploadVideo = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant photo library access to upload videos.',
          [{ text: 'OK' }]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        const videoUri = result.assets[0].uri;
        
        // Validate video length before proceeding
        const isValid = await validateVideoLength(videoUri);
        
        if (isValid) {
          router.push({
            pathname: '/analysis',
            params: { videoUri }
          });
        }
        // If not valid, validateVideoLength already showed the error alert
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick video. Please try again.');
      console.error(error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.welcomeText}>Welcome back</Text>
          <View style={styles.titleRow}>
            <Text style={styles.logo}>BETABREAK</Text>
            <View style={styles.betaBadge}>
              <Ionicons name="flask" size={10} color={Colors.dark.secondary} />
              <Text style={styles.betaText}>BETA</Text>
            </View>
          </View>
        </View>

        {/* Main Action Grid */}
        <View style={styles.actionGrid}>
          {/* Row 1: Upload & History */}
          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={styles.actionBlock}
              onPress={handleUploadVideo}
            >
              <LinearGradient
                colors={['#1A1A1F', '#222228']}
                style={styles.actionGradient}
              >
                <LinearGradient
                  colors={[Colors.dark.secondary, Colors.dark.accent]}
                  style={styles.actionIconBg}
                >
                  <Ionicons name="cloud-upload" size={36} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.actionTitle} numberOfLines={2}>Upload Climb</Text>
                <Text style={styles.actionSubtitle} numberOfLines={2}>Under 60 sec</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionBlock}
              onPress={() => router.push('/(tabs)/analyze')}
            >
              <LinearGradient
                colors={['#1A1A1F', '#222228']}
                style={styles.actionGradient}
              >
                <LinearGradient
                  colors={[Colors.dark.primary, Colors.dark.glow]}
                  style={styles.actionIconBg}
                >
                  <Ionicons name="time" size={36} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.actionTitle} numberOfLines={2}>History</Text>
                <Text style={styles.actionSubtitle} numberOfLines={2}>Past climbs</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Row 2: Progress & Training */}
          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={styles.actionBlock}
              onPress={() => router.push('/progress')}
            >
              <LinearGradient
                colors={['#1A1A1F', '#222228']}
                style={styles.actionGradient}
              >
                <LinearGradient
                  colors={[Colors.dark.secondary, Colors.dark.accent]}
                  style={styles.actionIconBg}
                >
                  <Ionicons name="stats-chart" size={36} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.actionTitle} numberOfLines={2}>Progress</Text>
                <Text style={styles.actionSubtitle} numberOfLines={2}>View stats</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionBlock}
              onPress={() => router.push('/(tabs)/training')}
            >
              <LinearGradient
                colors={['#1A1A1F', '#222228']}
                style={styles.actionGradient}
              >
                <LinearGradient
                  colors={[Colors.dark.primary, Colors.dark.glow]}
                  style={styles.actionIconBg}
                >
                  <Ionicons name="calendar" size={36} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.actionTitle} numberOfLines={2}>Training</Text>
                <Text style={styles.actionSubtitle} numberOfLines={2}>View plans</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingBottom: 60,
    paddingTop: 20,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  welcomeText: {
    fontSize: 15,
    color: Colors.dark.textSecondary,
    marginBottom: 12,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  betaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(77, 159, 255, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(77, 159, 255, 0.3)',
  },
  betaText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.dark.secondary,
    letterSpacing: 1,
  },
  actionGrid: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 24,
    justifyContent: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 20,
  },
  actionBlock: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    minHeight: 240,
  },
  actionGradient: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(77, 159, 255, 0.15)',
  },
  actionIconBg: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: Colors.dark.secondary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  actionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 6,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  actionSubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.1,
  },
});
