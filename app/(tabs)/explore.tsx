import { Colors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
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

export default function ProgressScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Your Progress</Text>
          <Text style={styles.headerSubtitle}>Track your climbing journey</Text>
        </View>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="filter" size={20} color="#FFFFFF" />
          <Text style={styles.filterText}>This Month</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Stats Overview */}
        <View style={styles.section}>
          <LinearGradient
            colors={[Colors.dark.secondary, Colors.dark.accent]}
            style={styles.statsCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.mainStat}>
              <Text style={styles.mainStatLabel}>Average Score</Text>
              <Text style={styles.mainStatValue}>7.4</Text>
              <View style={styles.trendBadge}>
                <Ionicons name="trending-up" size={16} color="#10B981" />
                <Text style={styles.trendText}>+0.8 this week</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons name="videocam" size={24} color={Colors.dark.secondary} />
              </View>
              <Text style={styles.statValue}>12</Text>
              <Text style={styles.statLabel}>Sessions</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons name="time" size={24} color="#F59E0B" />
              </View>
              <Text style={styles.statValue}>8.5h</Text>
              <Text style={styles.statLabel}>Total Time</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons name="flame" size={24} color="#EF4444" />
              </View>
              <Text style={styles.statValue}>14</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons name="trophy" size={24} color="#10B981" />
              </View>
              <Text style={styles.statValue}>V5</Text>
              <Text style={styles.statLabel}>Peak Grade</Text>
            </View>
          </View>
        </View>

        {/* Skill Progress */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skill Progress</Text>
          
          <View style={styles.skillProgressCard}>
            <View style={styles.skillRow}>
              <View style={styles.skillInfo}>
                <Ionicons name="footsteps" size={20} color={Colors.dark.secondary} />
                <Text style={styles.skillName}>Footwork</Text>
              </View>
              <Text style={styles.skillScore}>6.8</Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={styles.progressBarBackground}>
                <LinearGradient
                  colors={[Colors.dark.secondary, Colors.dark.accent]}
                  style={[styles.progressBarFill, { width: '68%' }]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </View>
              <Text style={styles.progressChange}>+0.4</Text>
            </View>
          </View>

          <View style={styles.skillProgressCard}>
            <View style={styles.skillRow}>
              <View style={styles.skillInfo}>
                <Ionicons name="hand-left" size={20} color={Colors.dark.secondary} />
                <Text style={styles.skillName}>Hand Placement</Text>
              </View>
              <Text style={styles.skillScore}>8.2</Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={styles.progressBarBackground}>
                <LinearGradient
                  colors={[Colors.dark.secondary, Colors.dark.accent]}
                  style={[styles.progressBarFill, { width: '82%' }]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </View>
              <Text style={styles.progressChange}>+0.2</Text>
            </View>
          </View>

          <View style={styles.skillProgressCard}>
            <View style={styles.skillRow}>
              <View style={styles.skillInfo}>
                <Ionicons name="body" size={20} color={Colors.dark.secondary} />
                <Text style={styles.skillName}>Body Position</Text>
              </View>
              <Text style={styles.skillScore}>7.1</Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={styles.progressBarBackground}>
                <LinearGradient
                  colors={[Colors.dark.secondary, Colors.dark.accent]}
                  style={[styles.progressBarFill, { width: '71%' }]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </View>
              <Text style={styles.progressChange}>+0.6</Text>
            </View>
          </View>

          <View style={styles.skillProgressCard}>
            <View style={styles.skillRow}>
              <View style={styles.skillInfo}>
                <Ionicons name="speedometer" size={20} color={Colors.dark.secondary} />
                <Text style={styles.skillName}>Efficiency</Text>
              </View>
              <Text style={styles.skillScore}>7.5</Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={styles.progressBarBackground}>
                <LinearGradient
                  colors={[Colors.dark.secondary, Colors.dark.accent]}
                  style={[styles.progressBarFill, { width: '75%' }]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </View>
              <Text style={styles.progressChange}>+0.5</Text>
            </View>
          </View>
        </View>

        {/* Activity Chart Placeholder */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Activity Overview</Text>
          <View style={styles.chartCard}>
            <View style={styles.chartPlaceholder}>
              <Ionicons name="bar-chart" size={48} color={Colors.dark.secondary} />
              <Text style={styles.chartText}>Activity chart coming soon</Text>
              <Text style={styles.chartSubtext}>Track your climbing frequency and performance over time</Text>
            </View>
          </View>
        </View>

        {/* Achievements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Achievements</Text>
          
          <View style={styles.achievementCard}>
            <View style={styles.achievementIcon}>
              <Ionicons name="trophy" size={28} color="#F59E0B" />
            </View>
            <View style={styles.achievementInfo}>
              <Text style={styles.achievementTitle}>First Analysis Complete!</Text>
              <Text style={styles.achievementDescription}>You've completed your first climbing analysis</Text>
              <Text style={styles.achievementDate}>2 days ago</Text>
            </View>
          </View>

          <View style={styles.achievementCard}>
            <View style={styles.achievementIcon}>
              <Ionicons name="flame" size={28} color="#EF4444" />
            </View>
            <View style={styles.achievementInfo}>
              <Text style={styles.achievementTitle}>Week Warrior</Text>
              <Text style={styles.achievementDescription}>Maintained a 7-day training streak</Text>
              <Text style={styles.achievementDate}>5 days ago</Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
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
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
  },
  filterText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  statsCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
  },
  mainStat: {
    alignItems: 'center',
  },
  mainStatLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 8,
  },
  mainStatValue: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  trendText: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: (width - 52) / 2,
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(91, 127, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  skillProgressCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  skillRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  skillInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  skillName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  skillScore: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.dark.secondary,
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBarBackground: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressChange: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
    minWidth: 40,
  },
  chartCard: {
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 24,
  },
  chartPlaceholder: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  chartText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 4,
  },
  chartSubtext: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
  },
  achievementCard: {
    flexDirection: 'row',
    backgroundColor: Colors.dark.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  achievementIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.dark.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginBottom: 6,
  },
  achievementDate: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  bottomPadding: {
    height: 40,
  },
});
