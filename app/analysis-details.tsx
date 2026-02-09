import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { Colors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getAnalysisById, SavedAnalysis } from '@/utils/analysisStorage';

export default function AnalysisDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const analysisId = params.analysisId as string;
  
  const [analysis, setAnalysis] = useState<SavedAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAnalysis();
  }, [analysisId]);

  const loadAnalysis = async () => {
    try {
      const data = await getAnalysisById(analysisId);
      if (data) {
        setAnalysis(data);
      } else {
        Alert.alert('Error', 'Analysis not found');
        router.back();
      }
    } catch (error) {
      console.error('Error loading analysis:', error);
      Alert.alert('Error', 'Failed to load analysis');
      router.back();
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return Colors.dark.success;
    if (score >= 6) return Colors.dark.primary;
    if (score >= 4) return Colors.dark.warning;
    return Colors.dark.error;
  };

  const getSeverityColor = (severity: 'high' | 'medium' | 'low') => {
    switch (severity) {
      case 'high':
        return Colors.dark.error;
      case 'medium':
        return Colors.dark.warning;
      case 'low':
        return Colors.dark.textSecondary;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  if (isLoading || !analysis) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.dark.primary} />
          <Text style={styles.loadingText}>Loading analysis...</Text>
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
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Analysis Details</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Thumbnail */}
        {analysis.thumbnailBase64 && (
          <View style={styles.thumbnailContainer}>
            <Image
              source={{ uri: `data:image/jpeg;base64,${analysis.thumbnailBase64}` }}
              style={styles.thumbnail}
              resizeMode="cover"
            />
          </View>
        )}

        {/* Date */}
        <View style={styles.dateCard}>
          <Ionicons name="calendar" size={20} color={Colors.dark.textSecondary} />
          <Text style={styles.dateText}>
            {formatDate(analysis.date)} at {formatTime(analysis.date)}
          </Text>
        </View>

        {/* Climb Details */}
        {(analysis.grade || analysis.routeName || analysis.location) && (
          <View style={styles.detailsCard}>
            {analysis.routeName && (
              <View style={styles.detailRow}>
                <Ionicons name="trending-up" size={20} color={Colors.dark.primary} />
                <Text style={styles.detailValue}>{analysis.routeName}</Text>
              </View>
            )}
            {analysis.grade && (
              <View style={styles.detailRow}>
                <Ionicons name="flash" size={20} color={Colors.dark.primary} />
                <Text style={styles.detailLabel}>Grade:</Text>
                <View style={styles.gradeBadge}>
                  <Text style={styles.gradeText}>{analysis.grade}</Text>
                </View>
              </View>
            )}
            {analysis.location && (
              <View style={styles.detailRow}>
                <Ionicons name="location" size={20} color={Colors.dark.primary} />
                <Text style={styles.detailValue}>{analysis.location}</Text>
              </View>
            )}
          </View>
        )}

        {/* Notes */}
        {analysis.notes && (
          <View style={styles.notesCard}>
            <View style={styles.notesHeader}>
              <Ionicons name="clipboard" size={20} color={Colors.dark.primary} />
              <Text style={styles.notesTitle}>Notes</Text>
            </View>
            <Text style={styles.notesText}>{analysis.notes}</Text>
          </View>
        )}

        {/* Beta Score */}
        <View style={styles.scoreContainer}>
          <LinearGradient
            colors={[getScoreColor(analysis.betaScore), getScoreColor(analysis.betaScore)]}
            style={styles.scoreCircle}
          >
            <Text style={styles.scoreValue}>{analysis.betaScore.toFixed(1)}</Text>
            <Text style={styles.scoreLabel}>Beta Score</Text>
          </LinearGradient>
          <Text style={styles.completionMessage}>{analysis.completionMessage}</Text>
        </View>

        {/* Skill Breakdowns */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skill Breakdown</Text>
          <View style={styles.skillsGrid}>
            {analysis.skillBreakdowns.map((skill, index) => (
              <View key={index} style={styles.skillCard}>
                <LinearGradient
                  colors={['#1A1A1F', '#222228']}
                  style={styles.skillCardGradient}
                >
                  <Ionicons name={skill.icon as any} size={32} color={Colors.dark.primary} />
                  <Text style={styles.skillName}>{skill.name}</Text>
                  <Text style={styles.skillScore}>{skill.score.toFixed(1)}/10</Text>
                  <View style={styles.skillBarBg}>
                    <LinearGradient
                      colors={[Colors.dark.primary, Colors.dark.glow]}
                      style={[styles.skillBar, { width: `${(skill.score / 10) * 100}%` }]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    />
                  </View>
                </LinearGradient>
              </View>
            ))}
          </View>
        </View>

        {/* Strengths */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="checkmark-circle" size={24} color={Colors.dark.success} />
            <Text style={styles.sectionTitle}>What You're Doing Well</Text>
          </View>
          {analysis.strengths.map((strength, index) => (
            <View key={index} style={styles.feedbackCard}>
              <LinearGradient
                colors={['#1A1A1F', '#222228']}
                style={styles.feedbackCardGradient}
              >
                <View style={styles.feedbackHeader}>
                  <Ionicons name="trophy" size={20} color={Colors.dark.success} />
                  <Text style={styles.feedbackTitle}>{strength.title}</Text>
                </View>
                <Text style={styles.feedbackDescription}>{strength.description}</Text>
              </LinearGradient>
            </View>
          ))}
        </View>

        {/* Areas for Improvement */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="fitness" size={24} color={Colors.dark.primary} />
            <Text style={styles.sectionTitle}>Areas for Improvement</Text>
          </View>
          {analysis.areasForImprovement.map((area, index) => (
            <View key={index} style={styles.feedbackCard}>
              <LinearGradient
                colors={['#1A1A1F', '#222228']}
                style={styles.feedbackCardGradient}
              >
                <View style={styles.feedbackHeader}>
                  <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(area.severity) }]}>
                    <Text style={styles.severityText}>{area.severity.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.feedbackTitle}>{area.title}</Text>
                </View>
                <Text style={styles.feedbackDescription}>{area.description}</Text>
              </LinearGradient>
            </View>
          ))}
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
  backButton: {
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
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  thumbnailContainer: {
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  thumbnail: {
    width: '100%',
    height: 200,
    backgroundColor: Colors.dark.cardBackground,
  },
  dateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.cardBackground,
    padding: 12,
    borderRadius: 12,
    gap: 8,
    marginBottom: 20,
  },
  dateText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    fontWeight: '600',
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: Colors.dark.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 4,
  },
  completionMessage: {
    fontSize: 18,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: 20,
    fontWeight: '600',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  skillCard: {
    width: '48%',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: Colors.dark.cardBackground,
  },
  skillCardGradient: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: Colors.dark.cardBackground,
  },
  skillName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 8,
    marginBottom: 4,
  },
  skillScore: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.dark.primary,
    marginBottom: 8,
  },
  skillBarBg: {
    width: '100%',
    height: 6,
    backgroundColor: Colors.dark.background,
    borderRadius: 3,
    overflow: 'hidden',
  },
  skillBar: {
    height: '100%',
    borderRadius: 3,
  },
  feedbackCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: Colors.dark.cardBackground,
  },
  feedbackCardGradient: {
    padding: 16,
    backgroundColor: Colors.dark.cardBackground,
  },
  feedbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  feedbackTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    flex: 1,
  },
  feedbackDescription: {
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 22,
    fontWeight: '500',
    opacity: 0.9,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  severityText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  detailsCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: '700',
    flex: 1,
  },
  gradeBadge: {
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  gradeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  notesCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  notesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  notesTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  notesText: {
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 22,
    opacity: 0.9,
  },
});

