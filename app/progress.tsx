import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { getAllAnalyses, SavedAnalysis } from '@/utils/analysisStorage';
import { LineChart } from 'react-native-chart-kit';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ProgressScreen() {
  const router = useRouter();
  const [analyses, setAnalyses] = useState<SavedAnalysis[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await getAllAnalyses();
      // Sort by date (oldest first for chart)
      const sorted = [...data].reverse();
      setAnalyses(sorted);
    } catch (error) {
      console.error('Error loading progress data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate stats
  const totalClimbs = analyses.length;
  const averageScore = analyses.length > 0
    ? analyses.reduce((sum, a) => sum + a.betaScore, 0) / analyses.length
    : 0;
  
  const highestScoreAnalysis = analyses.length > 0
    ? analyses.reduce((max, a) => a.betaScore > max.betaScore ? a : max)
    : null;

  // Calculate trend (last 3 vs previous 3)
  const getTrend = () => {
    if (analyses.length < 3) return 'neutral';
    
    const recent = analyses.slice(-3);
    const recentAvg = recent.reduce((sum, a) => sum + a.betaScore, 0) / 3;
    
    if (analyses.length < 6) {
      return recentAvg > 5 ? 'improving' : 'neutral';
    }
    
    const previous = analyses.slice(-6, -3);
    const previousAvg = previous.reduce((sum, a) => sum + a.betaScore, 0) / 3;
    
    if (recentAvg > previousAvg + 0.3) return 'improving';
    if (recentAvg < previousAvg - 0.3) return 'declining';
    return 'steady';
  };

  const trend = getTrend();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  // Prepare chart data
  const chartData = {
    labels: analyses.length > 0
      ? analyses.map(a => formatDate(a.date))
      : [''],
    datasets: [
      {
        data: analyses.length > 0
          ? analyses.map(a => a.betaScore)
          : [0],
        color: (opacity = 1) => `rgba(255, 127, 80, ${opacity})`, // Orange
        strokeWidth: 3,
      },
    ],
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <LinearGradient
        colors={[Colors.dark.primary, Colors.dark.glow]}
        style={styles.emptyIconBg}
      >
        <Ionicons name="trending-up" size={48} color="#FFFFFF" />
      </LinearGradient>
      <Text style={styles.emptyTitle}>No Progress Data Yet</Text>
      <Text style={styles.emptyText}>
        Complete your first analysis to start tracking your climbing progress!
      </Text>
      <TouchableOpacity
        style={styles.emptyButton}
        onPress={() => router.push('/(tabs)')}
      >
        <LinearGradient
          colors={[Colors.dark.primary, Colors.dark.glow, Colors.dark.secondary]}
          style={styles.emptyButtonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Ionicons name="add-circle-outline" size={24} color="#FFFFFF" />
          <Text style={styles.emptyButtonText}>Analyze a Video</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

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
        <Text style={styles.headerTitle}>Progress</Text>
        <View style={styles.backButton} />
      </View>

      {analyses.length === 0 ? (
        renderEmptyState()
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <LinearGradient
                colors={['#1A1A1F', '#222228']}
                style={styles.statCardGradient}
              >
                <Ionicons name="bar-chart" size={32} color={Colors.dark.primary} />
                <Text style={styles.statValue}>{totalClimbs}</Text>
                <Text style={styles.statLabel}>Total Climbs</Text>
              </LinearGradient>
            </View>

            <View style={styles.statCard}>
              <LinearGradient
                colors={['#1A1A1F', '#222228']}
                style={styles.statCardGradient}
              >
                <Ionicons name="analytics" size={32} color={Colors.dark.primary} />
                <Text style={styles.statValue}>{averageScore.toFixed(1)}</Text>
                <Text style={styles.statLabel}>Avg Score</Text>
              </LinearGradient>
            </View>

            <View style={styles.statCard}>
              <LinearGradient
                colors={['#1A1A1F', '#222228']}
                style={styles.statCardGradient}
              >
                <Ionicons name="trophy" size={32} color={Colors.dark.success} />
                <Text style={styles.statValue}>
                  {highestScoreAnalysis?.betaScore.toFixed(1)}
                </Text>
                <Text style={styles.statLabel}>Best Score</Text>
              </LinearGradient>
            </View>
          </View>

          {/* Trend Indicator */}
          <View style={styles.trendCard}>
            <View style={styles.trendHeader}>
              <Ionicons 
                name={trend === 'improving' ? 'trending-up' : trend === 'declining' ? 'trending-down' : 'remove'} 
                size={24} 
                color={trend === 'improving' ? Colors.dark.success : trend === 'declining' ? Colors.dark.error : Colors.dark.textSecondary} 
              />
              <Text style={styles.trendLabel}>Trend:</Text>
              <Text style={[
                styles.trendValue,
                { color: trend === 'improving' ? Colors.dark.success : trend === 'declining' ? Colors.dark.error : Colors.dark.textSecondary }
              ]}>
                {trend === 'improving' ? '↗️ Improving' : trend === 'declining' ? '↘️ Declining' : '→ Steady'}
              </Text>
            </View>
          </View>

          {/* Chart Section */}
          <View style={styles.chartSection}>
            <Text style={styles.chartTitle}>Beta Score Over Time</Text>
            <View style={styles.chartContainer}>
              <LineChart
                data={chartData}
                width={SCREEN_WIDTH - 40}
                height={220}
                chartConfig={{
                  backgroundColor: Colors.dark.cardBackground,
                  backgroundGradientFrom: Colors.dark.cardBackground,
                  backgroundGradientTo: Colors.dark.cardBackground,
                  decimalPlaces: 1,
                  color: (opacity = 1) => `rgba(255, 127, 80, ${opacity})`,
                  labelColor: (opacity = 1) => Colors.dark.textSecondary,
                  style: {
                    borderRadius: 16,
                  },
                  propsForDots: {
                    r: '6',
                    strokeWidth: '2',
                    stroke: Colors.dark.primary,
                  },
                  propsForBackgroundLines: {
                    strokeDasharray: '',
                    stroke: Colors.dark.border,
                    strokeWidth: 1,
                  },
                }}
                bezier
                style={styles.chart}
                fromZero
                segments={5}
                yAxisInterval={1}
              />
            </View>
            <Text style={styles.chartSubtitle}>
              Showing {totalClimbs} {totalClimbs === 1 ? 'climb' : 'climbs'}
            </Text>
          </View>

          {/* Best Climb Details */}
          {highestScoreAnalysis && (
            <View style={styles.bestClimbCard}>
              <View style={styles.bestClimbHeader}>
                <Ionicons name="star" size={24} color={Colors.dark.success} />
                <Text style={styles.bestClimbTitle}>Your Best Climb</Text>
              </View>
              <View style={styles.bestClimbContent}>
                <View style={styles.bestClimbScore}>
                  <Text style={styles.bestClimbScoreValue}>
                    {highestScoreAnalysis.betaScore.toFixed(1)}
                  </Text>
                  <Text style={styles.bestClimbScoreLabel}>Beta Score</Text>
                </View>
                <View style={styles.bestClimbDetails}>
                  <Text style={styles.bestClimbDate}>
                    {new Date(highestScoreAnalysis.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </Text>
                  {(highestScoreAnalysis.routeName || highestScoreAnalysis.grade) && (
                    <View style={styles.bestClimbMeta}>
                      {highestScoreAnalysis.grade && (
                        <View style={styles.bestClimbGrade}>
                          <Text style={styles.bestClimbGradeText}>
                            {highestScoreAnalysis.grade}
                          </Text>
                        </View>
                      )}
                      {highestScoreAnalysis.routeName && (
                        <Text style={styles.bestClimbRouteName} numberOfLines={1}>
                          {highestScoreAnalysis.routeName}
                        </Text>
                      )}
                    </View>
                  )}
                </View>
              </View>
              <TouchableOpacity
                style={styles.viewButton}
                onPress={() => {
                  router.push({
                    pathname: '/analysis-details',
                    params: { analysisId: highestScoreAnalysis.id },
                  });
                }}
              >
                <Text style={styles.viewButtonText}>View Details</Text>
                <Ionicons name="arrow-forward" size={18} color={Colors.dark.primary} />
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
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
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  statCardGradient: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: Colors.dark.cardBackground,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    fontWeight: '600',
  },
  trendCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  trendLabel: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    fontWeight: '600',
  },
  trendValue: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  chartSection: {
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  chartContainer: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 10,
    alignItems: 'center',
  },
  chart: {
    borderRadius: 16,
  },
  chartSubtitle: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    marginTop: 12,
    fontWeight: '500',
  },
  bestClimbCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: Colors.dark.success,
  },
  bestClimbHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  bestClimbTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  bestClimbContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginBottom: 16,
  },
  bestClimbScore: {
    alignItems: 'center',
  },
  bestClimbScoreValue: {
    fontSize: 48,
    fontWeight: '900',
    color: Colors.dark.success,
    letterSpacing: 1,
  },
  bestClimbScoreLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    fontWeight: '600',
  },
  bestClimbDetails: {
    flex: 1,
  },
  bestClimbDate: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginBottom: 8,
    fontWeight: '600',
  },
  bestClimbMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bestClimbGrade: {
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bestClimbGradeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  bestClimbRouteName: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '700',
    flex: 1,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  viewButtonText: {
    fontSize: 15,
    color: Colors.dark.primary,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyIconBg: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: Colors.dark.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  emptyButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: Colors.dark.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  emptyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});



