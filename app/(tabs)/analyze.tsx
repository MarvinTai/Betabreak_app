import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView as RNScrollView,
} from 'react-native';
import { Colors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useFocusEffect } from 'expo-router';
import { getAllAnalyses, deleteAnalysis, SavedAnalysis, updateAnalysisDetails } from '@/utils/analysisStorage';

export default function AnalyzeScreen() {
  const router = useRouter();
  const [analyses, setAnalyses] = useState<SavedAnalysis[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Edit modal state
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingAnalysis, setEditingAnalysis] = useState<SavedAnalysis | null>(null);
  const [editGrade, setEditGrade] = useState('');
  const [editRouteName, setEditRouteName] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const loadAnalyses = async () => {
    try {
      const data = await getAllAnalyses();
      setAnalyses(data);
    } catch (error) {
      console.error('Error loading analyses:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Load analyses when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadAnalyses();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadAnalyses();
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Analysis',
      'Are you sure you want to delete this analysis?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAnalysis(id);
              loadAnalyses();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete analysis');
            }
          },
        },
      ]
    );
  };

  const handleEdit = (analysis: SavedAnalysis) => {
    setEditingAnalysis(analysis);
    setEditGrade(analysis.grade || '');
    setEditRouteName(analysis.routeName || '');
    setEditLocation(analysis.location || '');
    setEditNotes(analysis.notes || '');
    setEditModalVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!editingAnalysis) return;

    try {
      await updateAnalysisDetails(editingAnalysis.id, {
        grade: editGrade.trim(),
        routeName: editRouteName.trim(),
        location: editLocation.trim(),
        notes: editNotes.trim(),
      });
      
      setEditModalVisible(false);
      loadAnalyses();
      Alert.alert('Success', 'Details updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update details');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return 'Today';
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return `${days} days ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
      });
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return Colors.dark.success;
    if (score >= 6) return Colors.dark.primary;
    if (score >= 4) return Colors.dark.warning;
    return Colors.dark.error;
  };

  const renderAnalysisItem = ({ item }: { item: SavedAnalysis }) => (
    <TouchableOpacity
      style={styles.analysisCard}
      onPress={() => {
        router.push({
          pathname: '/analysis-details',
          params: { analysisId: item.id },
        });
      }}
      activeOpacity={0.7}
    >
      <LinearGradient
        colors={['#1A1A1F', '#222228']}
        style={styles.cardGradient}
      >
        {/* Thumbnail */}
        <View style={styles.thumbnailContainer}>
          {item.thumbnailBase64 ? (
            <Image
              source={{ uri: `data:image/jpeg;base64,${item.thumbnailBase64}` }}
              style={styles.thumbnail}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
              <Ionicons name="videocam" size={32} color={Colors.dark.textSecondary} />
            </View>
          )}
          
          {/* Beta Score Badge */}
          <LinearGradient
            colors={[getScoreColor(item.betaScore), getScoreColor(item.betaScore)]}
            style={styles.scoreBadge}
          >
            <Text style={styles.scoreBadgeText}>{item.betaScore.toFixed(1)}</Text>
          </LinearGradient>
        </View>

        {/* Content */}
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={styles.dateContainer}>
              <Ionicons name="calendar-outline" size={14} color={Colors.dark.textSecondary} />
              <Text style={styles.dateText}>{formatDate(item.date)}</Text>
              <Text style={styles.timeText}>• {formatTime(item.date)}</Text>
            </View>
            
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  handleEdit(item);
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.actionButton}
              >
                <Ionicons name="pencil" size={18} color={Colors.dark.primary} />
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  handleDelete(item.id);
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.actionButton}
              >
                <Ionicons name="trash-outline" size={18} color={Colors.dark.error} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Grade and Route Info */}
          {(item.grade || item.routeName) && (
            <View style={styles.routeInfo}>
              {item.grade && (
                <View style={styles.gradeBadge}>
                  <Text style={styles.gradeText}>{item.grade}</Text>
                </View>
              )}
              {item.routeName && (
                <Text style={styles.routeName} numberOfLines={1}>{item.routeName}</Text>
              )}
            </View>
          )}

          <Text style={styles.completionMessage} numberOfLines={2}>
            {item.completionMessage}
          </Text>

          {/* Skill Breakdown Preview */}
          <View style={styles.skillsPreview}>
            {item.skillBreakdowns.slice(0, 3).map((skill, index) => (
              <View key={index} style={styles.skillChip}>
                <Ionicons name={skill.icon as any} size={14} color={Colors.dark.textSecondary} />
                <Text style={styles.skillChipText}>{skill.name}</Text>
                <Text style={styles.skillChipScore}>{skill.score.toFixed(1)}</Text>
              </View>
            ))}
          </View>

          {/* View Details Button */}
          <View style={styles.viewButtonContainer}>
            <Ionicons name="arrow-forward" size={18} color={Colors.dark.primary} />
            <Text style={styles.viewButtonText}>View Details</Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <LinearGradient
        colors={[Colors.dark.primary, Colors.dark.glow]}
        style={styles.emptyIconBg}
      >
        <Ionicons name="analytics-outline" size={48} color="#FFFFFF" />
      </LinearGradient>
      <Text style={styles.emptyTitle}>No Analysis History</Text>
      <Text style={styles.emptyText}>
        Upload or record a climbing video to get started with AI-powered technique analysis.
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
        <View>
          <Text style={styles.headerTitle}>Analysis History</Text>
          <Text style={styles.headerSubtitle}>
            {analyses.length} {analyses.length === 1 ? 'analysis' : 'analyses'}
          </Text>
        </View>
        
        {analyses.length > 0 && (
          <TouchableOpacity
            onPress={onRefresh}
            style={styles.refreshButton}
          >
            <Ionicons name="refresh" size={24} color={Colors.dark.primary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Analysis List */}
      <FlatList
        data={analyses}
        renderItem={renderAnalysisItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContainer,
          analyses.length === 0 && styles.listContainerEmpty,
        ]}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.dark.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Edit Details Modal */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Climb Details</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Ionicons name="close" size={28} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <RNScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {/* Grade */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Grade</Text>
                <TextInput
                  style={styles.input}
                  value={editGrade}
                  onChangeText={setEditGrade}
                  placeholder="e.g. V5, 5.12a"
                  placeholderTextColor={Colors.dark.textSecondary}
                />
              </View>

              {/* Route Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Route Name</Text>
                <TextInput
                  style={styles.input}
                  value={editRouteName}
                  onChangeText={setEditRouteName}
                  placeholder="e.g. The Mandala"
                  placeholderTextColor={Colors.dark.textSecondary}
                />
              </View>

              {/* Location */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Location</Text>
                <TextInput
                  style={styles.input}
                  value={editLocation}
                  onChangeText={setEditLocation}
                  placeholder="e.g. Bishop, CA"
                  placeholderTextColor={Colors.dark.textSecondary}
                />
              </View>

              {/* Notes */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={editNotes}
                  onChangeText={setEditNotes}
                  placeholder="Add your thoughts, conditions, sends, etc."
                  placeholderTextColor={Colors.dark.textSecondary}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
            </RNScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveEdit}
              >
                <LinearGradient
                  colors={[Colors.dark.primary, Colors.dark.glow, Colors.dark.secondary]}
                  style={styles.saveButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.saveButtonText}>Save</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
    paddingVertical: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginTop: 4,
    fontWeight: '500',
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.dark.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  listContainerEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  analysisCard: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: Colors.dark.cardBackground,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  cardGradient: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: Colors.dark.cardBackground,
  },
  thumbnailContainer: {
    position: 'relative',
    marginRight: 12,
  },
  thumbnail: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: Colors.dark.cardBackground,
  },
  thumbnailPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    minWidth: 40,
    alignItems: 'center',
  },
  scoreBadgeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    fontWeight: '600',
  },
  timeText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    fontWeight: '500',
  },
  completionMessage: {
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 20,
    marginBottom: 8,
    fontWeight: '500',
  },
  skillsPreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  skillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(77, 159, 255, 0.2)',
  },
  skillChipText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  skillChipScore: {
    fontSize: 11,
    color: Colors.dark.primary,
    fontWeight: '800',
  },
  viewButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewButtonText: {
    fontSize: 13,
    color: Colors.dark.primary,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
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
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 4,
  },
  routeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  gradeBadge: {
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  gradeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  routeName: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '700',
    flex: 1,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.dark.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  modalScroll: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    padding: 16,
    color: '#FFFFFF',
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  textArea: {
    height: 100,
    paddingTop: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  cancelButton: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: Colors.dark.cardBackground,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  saveButton: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  saveButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
