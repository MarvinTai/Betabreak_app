import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';

interface Exercise {
  name: string;
  type: string;
  sets?: string;
  duration?: string;
}

interface DayPlan {
  day: string;
  focus: string;
  exercises: Exercise[];
  completed: boolean;
}

export default function TrainingPlanScreen() {
  const router = useRouter();
  const [weeklyPlan] = useState<DayPlan[]>([
    {
      day: 'Monday',
      focus: 'Finger Strength',
      exercises: [
        { name: 'Easy Routes Warm-up', type: 'Warm-up', duration: '15 min' },
        { name: 'Hangboard Protocol', type: 'Strength', sets: '5x10 sec hangs' },
        { name: 'Crimp Training', type: 'Technique', sets: '3x8 reps' },
        { name: 'Pinch Grip Holds', type: 'Strength', duration: '20 min' },
      ],
      completed: false,
    },
    {
      day: 'Tuesday',
      focus: 'Power & Dynos',
      exercises: [
        { name: 'Dynamic Stretching', type: 'Warm-up', duration: '10 min' },
        { name: 'Campus Board Training', type: 'Power', sets: '5x3 reps' },
        { name: 'Dyno Practice', type: 'Power', sets: '10 attempts' },
        { name: 'Core for Climbing', type: 'Strength', duration: '15 min' },
      ],
      completed: false,
    },
    {
      day: 'Wednesday',
      focus: 'Recovery & Mobility',
      exercises: [
        { name: 'Easy Boulder Problems', type: 'Recovery', duration: '30 min' },
        { name: 'Yoga for Climbers', type: 'Mobility', duration: '30 min' },
        { name: 'Finger Tendon Massage', type: 'Recovery', duration: '15 min' },
      ],
      completed: false,
    },
    {
      day: 'Thursday',
      focus: 'Technique Focus',
      exercises: [
        { name: 'Silent Feet Drill', type: 'Warm-up', duration: '15 min' },
        { name: 'Footwork Precision', type: 'Technique', sets: '6x5 problems' },
        { name: 'Hip Movement Practice', type: 'Technique', duration: '20 min' },
        { name: 'Cool Down Stretch', type: 'Recovery', duration: '10 min' },
      ],
      completed: false,
    },
    {
      day: 'Friday',
      focus: 'Endurance Building',
      exercises: [
        { name: 'Route Warm-up', type: 'Warm-up', duration: '10 min' },
        { name: '4x4s (4 Routes, 4 Min Rest)', type: 'Conditioning', sets: '4 rounds' },
        { name: 'Continuous Climbing', type: 'Conditioning', duration: '15 min' },
        { name: 'Antagonist Training', type: 'Strength', sets: '3 sets' },
      ],
      completed: false,
    },
    {
      day: 'Saturday',
      focus: 'Project Day',
      exercises: [
        { name: 'Route Reading Practice', type: 'Mental', duration: '20 min' },
        { name: 'Work Your Project', type: 'Technical', duration: '60 min' },
        { name: 'Beta Analysis', type: 'Mental', sets: 'Multiple attempts' },
      ],
      completed: false,
    },
    {
      day: 'Sunday',
      focus: 'Rest & Recovery',
      exercises: [
        { name: 'Light Walk or Hike', type: 'Recovery', duration: '30 min' },
        { name: 'Stretching & Mobility', type: 'Recovery', duration: '20 min' },
        { name: 'Nutrition Planning', type: 'Nutrition', duration: '30 min' },
      ],
      completed: false,
    },
  ]);

  const getTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      'Warm-up': '#F59E0B',
      'Technique': '#5B7FFF',
      'Power': '#EF4444',
      'Strength': '#EF4444',
      'Recovery': '#10B981',
      'Mobility': '#10B981',
      'Live': '#8B5CF6',
      'Conditioning': '#EC4899',
      'Speed': '#F97316',
      'Drilling': '#3B82F6',
      'Technical': '#5B7FFF',
      'Mental': '#6366F1',
      'Nutrition': '#14B8A6',
    };
    return colors[type] || Colors.dark.textSecondary;
  };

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
        <Text style={styles.headerTitle}>Training Plan</Text>
        <TouchableOpacity style={styles.editButton}>
          <Ionicons name="create-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Plan Header Card */}
      <View style={styles.planHeader}>
        <LinearGradient
          colors={[Colors.dark.secondary, Colors.dark.accent]}
          style={styles.planHeaderGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.planHeaderContent}>
            <Ionicons name="calendar" size={32} color="#FFFFFF" />
            <View style={styles.planHeaderText}>
              <Text style={styles.planTitle}>Weekly Training Schedule</Text>
              <Text style={styles.planSubtitle}>Personalized based on your analysis</Text>
            </View>
          </View>
          
          <View style={styles.planStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>7</Text>
              <Text style={styles.statLabel}>Days</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>0</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>0%</Text>
              <Text style={styles.statLabel}>Progress</Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Daily Plans */}
        {weeklyPlan.map((dayPlan, index) => (
          <View key={index} style={styles.dayCard}>
            <View style={styles.dayHeader}>
              <View style={styles.dayInfo}>
                <View style={[
                  styles.dayCircle,
                  dayPlan.completed && styles.dayCircleCompleted
                ]}>
                  {dayPlan.completed ? (
                    <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                  ) : (
                    <Text style={styles.dayNumber}>{index + 1}</Text>
                  )}
                </View>
                <View>
                  <Text style={styles.dayName}>{dayPlan.day}</Text>
                  <Text style={styles.dayFocus}>{dayPlan.focus}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.dayExpandButton}>
                <Ionicons name="chevron-down" size={20} color={Colors.dark.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Exercises */}
            <View style={styles.exercisesContainer}>
              {dayPlan.exercises.map((exercise, exIndex) => (
                <View key={exIndex} style={styles.exerciseItem}>
                  <View style={[
                    styles.exerciseTypeIndicator,
                    { backgroundColor: getTypeColor(exercise.type) + '33' }
                  ]}>
                    <View style={[
                      styles.exerciseTypeDot,
                      { backgroundColor: getTypeColor(exercise.type) }
                    ]} />
                  </View>
                  <View style={styles.exerciseInfo}>
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                    <View style={styles.exerciseDetails}>
                      <View style={[
                        styles.exerciseTypeBadge,
                        { backgroundColor: getTypeColor(exercise.type) + '22' }
                      ]}>
                        <Text style={[
                          styles.exerciseTypeText,
                          { color: getTypeColor(exercise.type) }
                        ]}>
                          {exercise.type}
                        </Text>
                      </View>
                      {(exercise.sets || exercise.duration) && (
                        <Text style={styles.exerciseMeta}>
                          {exercise.sets || exercise.duration}
                        </Text>
                      )}
                    </View>
                  </View>
                </View>
              ))}
            </View>

            {/* Day Actions */}
            <View style={styles.dayActions}>
              <TouchableOpacity style={styles.dayActionButton}>
                <Ionicons name="play-circle" size={20} color={Colors.dark.secondary} />
                <Text style={styles.dayActionText}>Start Workout</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dayActionButtonSecondary}>
                <Ionicons name="information-circle-outline" size={20} color={Colors.dark.textSecondary} />
                <Text style={styles.dayActionTextSecondary}>Details</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.adjustButton}>
            <LinearGradient
              colors={[Colors.dark.secondary, Colors.dark.accent]}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="settings" size={20} color="#FFFFFF" />
              <Text style={styles.buttonText}>Adjust Plan</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.exportButton}>
            <Ionicons name="download-outline" size={20} color="#FFFFFF" />
            <Text style={styles.exportButtonText}>Export to Calendar</Text>
          </TouchableOpacity>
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
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  planHeader: {
    margin: 20,
  },
  planHeaderGradient: {
    borderRadius: 20,
    padding: 20,
  },
  planHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  planHeaderText: {
    marginLeft: 12,
    flex: 1,
  },
  planTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  planSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  planStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  scrollView: {
    flex: 1,
  },
  dayCard: {
    backgroundColor: Colors.dark.card,
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  dayInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.dark.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  dayCircleCompleted: {
    backgroundColor: Colors.dark.success,
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  dayName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  dayFocus: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  dayExpandButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  exercisesContainer: {
    marginBottom: 16,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  exerciseTypeIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  exerciseTypeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  exerciseDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  exerciseTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  exerciseTypeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  exerciseMeta: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  dayActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
  },
  dayActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(91, 127, 255, 0.2)',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  dayActionText: {
    color: Colors.dark.secondary,
    fontSize: 14,
    fontWeight: '600',
  },
  dayActionButtonSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.dark.backgroundSecondary,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  dayActionTextSecondary: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  bottomActions: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  adjustButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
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
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.dark.card,
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  exportButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 40,
  },
});

