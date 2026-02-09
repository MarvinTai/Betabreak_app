import { Colors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
    Alert,
    Linking,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const TALLY_FORM_URL = 'https://tally.so/r/ODX9gY';

export default function TrainingScreen() {
  const handleOpenTallyForm = async () => {
    try {
      const supported = await Linking.canOpenURL(TALLY_FORM_URL);
      
      if (supported) {
        await Linking.openURL(TALLY_FORM_URL);
      } else {
        Alert.alert('Error', 'Unable to open the form');
      }
    } catch (error) {
      console.error('Error opening Tally form:', error);
      Alert.alert('Error', 'Failed to open the form');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Icon */}
        <View style={styles.iconContainer}>
          <LinearGradient
            colors={[Colors.dark.primary, Colors.dark.glow]}
            style={styles.iconGradient}
          >
            <Ionicons name="barbell" size={64} color="#FFFFFF" />
          </LinearGradient>
        </View>

        {/* Header */}
        <Text style={styles.header}>🏋️ Training Plans</Text>
        <Text style={styles.comingSoon}>Coming Soon</Text>

        {/* Description */}
        <View style={styles.descriptionContainer}>
          <Text style={styles.description}>
            Personalized training plans based on your climbing analysis are in development.
          </Text>
          <Text style={styles.notifyText}>Get notified when they launch:</Text>
        </View>

        {/* Tally Form Link */}
        <TouchableOpacity
          style={styles.tallyLinkButton}
          onPress={handleOpenTallyForm}
        >
          <LinearGradient
            colors={[Colors.dark.primary, Colors.dark.glow, Colors.dark.secondary]}
            style={styles.submitButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="mail" size={20} color="#FFFFFF" />
            <Text style={styles.tallyLinkText}>Fill in email here</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>

        {/* Feature Teaser */}
        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>Training plans will include:</Text>
          
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <View style={styles.featureIconBg}>
                <Ionicons name="analytics" size={20} color={Colors.dark.primary} />
              </View>
              <Text style={styles.featureText}>
                Personalized drills based on your weaknesses
              </Text>
            </View>

            <View style={styles.featureItem}>
              <View style={styles.featureIconBg}>
                <Ionicons name="trending-up" size={20} color={Colors.dark.primary} />
              </View>
              <Text style={styles.featureText}>
                Progress tracking by skill area
              </Text>
            </View>

            <View style={styles.featureItem}>
              <View style={styles.featureIconBg}>
                <Ionicons name="calendar" size={20} color={Colors.dark.primary} />
              </View>
              <Text style={styles.featureText}>
                Recommended training schedules
              </Text>
            </View>

            <View style={styles.featureItem}>
              <View style={styles.featureIconBg}>
                <Ionicons name="fitness" size={20} color={Colors.dark.primary} />
              </View>
              <Text style={styles.featureText}>
                Adaptive plans that evolve with your progress
              </Text>
            </View>
          </View>
        </View>

        {/* Bottom Spacer */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconGradient: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.dark.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  header: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  comingSoon: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.dark.primary,
    textAlign: 'center',
    marginBottom: 32,
    letterSpacing: 0.5,
  },
  descriptionContainer: {
    marginBottom: 32,
  },
  description: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  notifyText: {
    fontSize: 18,
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  tallyLinkButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: Colors.dark.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 40,
  },
  submitButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 32,
    gap: 12,
  },
  tallyLinkText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  featuresContainer: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  featuresTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  featuresList: {
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  featureIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: {
    flex: 1,
    fontSize: 15,
    color: '#FFFFFF',
    lineHeight: 22,
    paddingTop: 8,
    fontWeight: '500',
  },
  bottomSpacer: {
    height: 40,
  },
});
