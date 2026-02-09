import { Colors } from '@/constants/theme';
import { analyzeClimbingVideo } from '@/services/gemini-api';
import { saveAnalysis } from '@/utils/analysisStorage';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');

interface SkillBreakdown {
  name: string;
  score: number;
  icon: keyof typeof Ionicons.glyphMap;
}

interface AreaForImprovement {
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
}

interface Strength {
  title: string;
  description: string;
}

export default function AnalysisScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [lastPlanCreated, setLastPlanCreated] = useState<Date | null>(null);
  const [loadingStatus, setLoadingStatus] = useState('Preparing analysis...');
  const [loadingProgress, setLoadingProgress] = useState(0);

  useEffect(() => {
    analyzeVideo();
  }, []);

  const analyzeVideo = async () => {
    try {
      setIsLoading(true);
      setLoadingStatus('Preparing analysis...');
      setLoadingProgress(0);
      
      // Get video URI and trim parameters from params
      const videoUri = params.videoUri as string;
      const startTime = params.startTime ? parseFloat(params.startTime as string) : 0;
      const endTime = params.endTime ? parseFloat(params.endTime as string) : undefined;
      
      console.log('\n========================================');
      console.log('ANALYSIS SCREEN: Starting analysis');
      console.log('Video URI from params:', videoUri);
      console.log('Trim range:', startTime, '-', endTime);
      console.log('========================================\n');
      
      if (!videoUri) {
        Alert.alert('Error', 'No video provided for analysis');
        router.back();
        return;
      }

      // Call Gemini API for visual analysis with trim parameters
      console.log('Calling analyzeClimbingVideo with visual analysis...');
      const analysis = await analyzeClimbingVideo(
        videoUri,
        startTime,
        endTime,
        (status, progress) => {
          setLoadingStatus(status);
          setLoadingProgress(progress);
        }
      );
      
      console.log('Analysis completed successfully!');
      setAnalysisData(analysis);
      
      // Save analysis to local storage
      try {
        await saveAnalysis(videoUri, analysis);
        console.log('Analysis saved to history');
      } catch (saveError) {
        console.error('Error saving analysis:', saveError);
        // Don't block the UI if save fails
      }
      
      setIsLoading(false);
      
    } catch (error) {
      console.error('\n========================================');
      console.error('ANALYSIS ERROR:', error);
      console.error('========================================\n');
      setIsLoading(false);
      
      Alert.alert(
        'Analysis Error',
        error instanceof Error ? error.message : 'Failed to analyze video. Please try again.',
        [
          {
            text: 'Use Mock Data',
            onPress: () => {
              // Use mock data as fallback
              setAnalysisData({
                overallScore: 7.4,
                completionMessage: 'Mock analysis (video analysis unavailable)',
                skillBreakdowns: [
                  { name: 'Footwork', score: 6.8, icon: 'footsteps' },
                  { name: 'Hand Placement', score: 8.2, icon: 'hand-left' },
                  { name: 'Body Position', score: 7.1, icon: 'body' },
                  { name: 'Efficiency', score: 7.5, icon: 'speedometer' },
                ],
                strengths: [
                  { title: 'Good Form', description: 'Mock data - real analysis unavailable' },
                ],
                areasForImprovement: [
                  { title: 'Practice', description: 'Mock data - real analysis unavailable', severity: 'medium' as const },
                ],
              });
              setIsLoading(false);
            },
          },
          {
            text: 'Go Back',
            style: 'cancel',
            onPress: () => router.back(),
          },
        ]
      );
    }
  };

  const canCreatePlan = () => {
    if (!lastPlanCreated) return true;
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    return lastPlanCreated < oneWeekAgo;
  };

  const handleCreatePlan = () => {
    if (!canCreatePlan()) {
      const daysLeft = 7 - Math.floor((Date.now() - lastPlanCreated!.getTime()) / (1000 * 60 * 60 * 24));
      Alert.alert(
        'Training Plan Active',
        `You can create a new plan in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}. Stick with your current plan for best results!`,
        [{ text: 'OK' }]
      );
      return;
    }
    
    setLastPlanCreated(new Date());
    router.push('/training-plan');
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#10B981';
      default: return Colors.dark.textSecondary;
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high': return 'alert-circle';
      case 'medium': return 'warning';
      case 'low': return 'information-circle';
      default: return 'information-circle';
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.loadingContainer}>
          <LinearGradient
            colors={[Colors.dark.secondary, Colors.dark.accent]}
            style={styles.loadingCircle}
          >
            <Ionicons name="analytics" size={40} color="#FFFFFF" />
          </LinearGradient>
          <ActivityIndicator size="large" color={Colors.dark.secondary} style={styles.spinner} />
          <Text style={styles.loadingTitle}>Analyzing Your Climbing</Text>
          <Text style={styles.loadingSubtitle}>{loadingStatus}</Text>
          
          {/* Progress Bar */}
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBarBg}>
              <LinearGradient
                colors={[Colors.dark.primary, Colors.dark.secondary]}
                style={[styles.progressBar, { width: `${loadingProgress * 100}%` }]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
            </View>
            <Text style={styles.progressText}>{Math.round(loadingProgress * 100)}%</Text>
          </View>

          <View style={styles.loadingSteps}>
            <View style={[styles.loadingStepRow, loadingProgress > 0.1 && styles.loadingStepActive]}>
              <Ionicons 
                name={loadingProgress > 0.5 ? "checkmark-circle" : "time"} 
                size={20} 
                color={loadingProgress > 0.5 ? Colors.dark.success : Colors.dark.textSecondary} 
              />
              <Text style={styles.loadingStep}>Extract video frames</Text>
            </View>
            <View style={[styles.loadingStepRow, loadingProgress > 0.5 && styles.loadingStepActive]}>
              <Ionicons 
                name={loadingProgress >= 1.0 ? "checkmark-circle" : "time"} 
                size={20} 
                color={loadingProgress >= 1.0 ? Colors.dark.success : Colors.dark.textSecondary} 
              />
              <Text style={styles.loadingStep}>AI visual analysis</Text>
            </View>
          </View>
          
          <Text style={styles.loadingNote}>
            Using visual analysis mode • This may take 15-30 seconds
          </Text>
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
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Analysis Results</Text>
        <TouchableOpacity style={styles.shareButton}>
          <Ionicons name="share-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Analysis Complete Banner */}
        <LinearGradient
          colors={[Colors.dark.secondary, Colors.dark.accent]}
          style={styles.completeBanner}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.completeIcon}>
            <Ionicons name="checkmark-circle" size={48} color="#FFFFFF" />
          </View>
          <Text style={styles.completeTitle}>ANALYSIS COMPLETE</Text>
          <Text style={styles.completeSubtitle}>{analysisData.completionMessage}</Text>
        </LinearGradient>

        {/* Performance Score */}
        <View style={styles.section}>
          <View style={styles.scoreCard}>
            <Ionicons name="trophy" size={24} color={Colors.dark.secondary} />
            <Text style={styles.scoreLabel}>Performance Score</Text>
            <Text style={styles.scoreValue}>{analysisData.overallScore}</Text>
            <Text style={styles.scoreMax}>/10</Text>
            
            {/* Score Bar */}
            <View style={styles.scoreBarContainer}>
              <View style={styles.scoreBarBackground}>
                <LinearGradient
                  colors={[Colors.dark.secondary, Colors.dark.accent]}
                  style={[styles.scoreBarFill, { width: `${analysisData.overallScore * 10}%` }]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </View>
            </View>
            
            <View style={styles.performanceTag}>
              <Text style={styles.performanceTagText}>
                🎯 Good performance with room for improvement
              </Text>
            </View>
          </View>
        </View>

        {/* Skill Breakdowns */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="bar-chart" size={20} color={Colors.dark.secondary} />
            <Text style={styles.sectionTitle}>Skill Breakdown</Text>
          </View>
          
          {analysisData.skillBreakdowns.map((skill: SkillBreakdown, index: number) => (
            <View key={index} style={styles.skillCard}>
              <View style={styles.skillHeader}>
                <View style={styles.skillIcon}>
                  <Ionicons name={skill.icon} size={20} color={Colors.dark.secondary} />
                </View>
                <Text style={styles.skillName}>{skill.name}</Text>
                <Text style={styles.skillScore}>{skill.score}<Text style={styles.skillMax}>/10</Text></Text>
              </View>
              <View style={styles.skillBarBackground}>
                <LinearGradient
                  colors={[Colors.dark.secondary, Colors.dark.accent]}
                  style={[styles.skillBarFill, { width: `${skill.score * 10}%` }]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </View>
            </View>
          ))}
        </View>

        {/* What You're Doing Well */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.dark.success} />
            <Text style={styles.sectionTitle}>What You're Doing Well</Text>
          </View>
          
          {analysisData.strengths.map((strength: Strength, index: number) => (
            <View key={index} style={styles.strengthCard}>
              <View style={styles.strengthHeader}>
                <View style={styles.strengthIconContainer}>
                  <Ionicons name="trophy" size={20} color={Colors.dark.success} />
                </View>
                <Text style={styles.strengthTitle}>{strength.title}</Text>
              </View>
              <Text style={styles.strengthDescription}>{strength.description}</Text>
            </View>
          ))}
        </View>

        {/* Areas for Improvement */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="bulb" size={20} color={Colors.dark.secondary} />
            <Text style={styles.sectionTitle}>Areas for Improvement</Text>
          </View>
          
          {analysisData.areasForImprovement.map((area: AreaForImprovement, index: number) => (
            <View key={index} style={styles.improvementCard}>
              <View style={styles.improvementHeader}>
                <View style={[styles.severityDot, { backgroundColor: getSeverityColor(area.severity) }]} />
                <Text style={styles.improvementTitle}>{area.title}</Text>
                <Ionicons 
                  name={getSeverityIcon(area.severity) as any} 
                  size={20} 
                  color={getSeverityColor(area.severity)} 
                />
              </View>
              <Text style={styles.improvementDescription}>{area.description}</Text>
            </View>
          ))}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity 
            style={[styles.primaryActionButton, !canCreatePlan() && styles.disabledButton]}
            onPress={handleCreatePlan}
          >
            <LinearGradient
              colors={canCreatePlan() ? [Colors.dark.primary, Colors.dark.glow, Colors.dark.secondary] : ['#4A4A4A', '#3A3A3A']}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="calendar" size={20} color="#FFFFFF" />
              <Text style={styles.buttonText}>
                {canCreatePlan() ? 'Create Customized Training Plan' : 'Training Plan Active'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryActionButton}
            onPress={() => router.push('/record')}
          >
            <Text style={styles.secondaryButtonText}>Record Another Session</Text>
          </TouchableOpacity>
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
    padding: 20,
  },
  loadingCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  spinner: {
    marginVertical: 20,
  },
  loadingTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  loadingSubtitle: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  loadingSteps: {
    alignItems: 'flex-start',
    marginTop: 16,
    width: '100%',
  },
  loadingStepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    opacity: 0.4,
  },
  loadingStepActive: {
    opacity: 1,
  },
  loadingStep: {
    fontSize: 14,
    color: Colors.dark.text,
    marginLeft: 12,
    fontWeight: '500',
  },
  progressBarContainer: {
    width: '100%',
    paddingHorizontal: 40,
    marginTop: 24,
    marginBottom: 8,
  },
  progressBarBg: {
    width: '100%',
    height: 8,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    fontWeight: '600',
  },
  loadingNote: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    marginTop: 16,
    fontStyle: 'italic',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  completeBanner: {
    margin: 20,
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
  },
  completeIcon: {
    marginBottom: 12,
  },
  completeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    letterSpacing: 2,
  },
  completeSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scoreCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginTop: 12,
    marginBottom: 8,
  },
  scoreValue: {
    fontSize: 72,
    fontWeight: 'bold',
    color: Colors.dark.secondary,
    lineHeight: 80,
  },
  scoreMax: {
    fontSize: 24,
    color: Colors.dark.textSecondary,
    marginBottom: 20,
  },
  scoreBarContainer: {
    width: '100%',
    marginBottom: 16,
  },
  scoreBarBackground: {
    width: '100%',
    height: 8,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  scoreBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  performanceTag: {
    backgroundColor: 'rgba(91, 127, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  performanceTagText: {
    color: '#FFFFFF',
    fontSize: 13,
  },
  skillCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  skillHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  skillIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(91, 127, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  skillName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  skillScore: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.dark.secondary,
  },
  skillMax: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  skillBarBackground: {
    width: '100%',
    height: 6,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 3,
    overflow: 'hidden',
  },
  skillBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  improvementCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  improvementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  severityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  improvementTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  improvementDescription: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    lineHeight: 20,
    marginLeft: 16,
  },
  strengthCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  strengthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  strengthIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  strengthTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  strengthDescription: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    lineHeight: 20,
    marginLeft: 44,
  },
  drillCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  drillHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  drillTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  drillDescription: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    maxWidth: width - 140,
  },
  startButton: {
    backgroundColor: Colors.dark.secondary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  drillFooter: {
    flexDirection: 'row',
  },
  difficultyBadge: {
    backgroundColor: Colors.dark.backgroundSecondary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  difficultyText: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
  },
  actionSection: {
    padding: 20,
    paddingBottom: 40,
  },
  primaryActionButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryActionButton: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

