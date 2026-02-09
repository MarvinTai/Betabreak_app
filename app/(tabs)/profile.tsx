import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
  Image,
  TextInput,
} from 'react-native';
import { Colors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { getAllAnalyses, clearAllAnalyses } from '@/utils/analysisStorage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

const PROFILE_PICTURE_KEY = '@profile_picture';
const USER_NAME_KEY = '@user_name';

export default function ProfileScreen() {
  const router = useRouter();
  const [totalClimbs, setTotalClimbs] = useState(0);
  const [averageScore, setAverageScore] = useState(0);
  const [highestScore, setHighestScore] = useState(0);
  const [totalWaitlistEmails, setTotalWaitlistEmails] = useState(0);
  const [profilePictureUri, setProfilePictureUri] = useState<string | null>(null);
  const [userName, setUserName] = useState('Climber');
  const [isEditingName, setIsEditingName] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const loadStats = async () => {
    try {
      const analyses = await getAllAnalyses();
      setTotalClimbs(analyses.length);
      
      if (analyses.length > 0) {
        const avg = analyses.reduce((sum, a) => sum + a.betaScore, 0) / analyses.length;
        setAverageScore(avg);
        
        const max = Math.max(...analyses.map(a => a.betaScore));
        setHighestScore(max);
      } else {
        setAverageScore(0);
        setHighestScore(0);
      }

      // Get waitlist count
      const waitlistData = await AsyncStorage.getItem('@training_waitlist');
      if (waitlistData) {
        const waitlist = JSON.parse(waitlistData);
        setTotalWaitlistEmails(waitlist.length);
      }

      // Load profile picture
      const savedPicture = await AsyncStorage.getItem(PROFILE_PICTURE_KEY);
      if (savedPicture) {
        setProfilePictureUri(savedPicture);
      }

      // Load user name
      const savedName = await AsyncStorage.getItem(USER_NAME_KEY);
      if (savedName) {
        setUserName(savedName);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleChangeProfilePicture = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant photo library access to change your profile picture.',
          [{ text: 'OK' }]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        await AsyncStorage.setItem(PROFILE_PICTURE_KEY, imageUri);
        setProfilePictureUri(imageUri);
      }
    } catch (error) {
      console.error('Error changing profile picture:', error);
      Alert.alert('Error', 'Failed to change profile picture');
    }
  };

  const handleRemoveProfilePicture = async () => {
    Alert.alert(
      'Remove Profile Picture',
      'Are you sure you want to remove your profile picture?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(PROFILE_PICTURE_KEY);
              setProfilePictureUri(null);
            } catch (error) {
              Alert.alert('Error', 'Failed to remove profile picture');
            }
          },
        },
      ]
    );
  };

  const handleEditName = () => {
    setIsEditingName(true);
  };

  const handleSaveName = async () => {
    try {
      const trimmedName = userName.trim();
      if (!trimmedName) {
        setUserName('Climber');
        await AsyncStorage.removeItem(USER_NAME_KEY);
      } else {
        await AsyncStorage.setItem(USER_NAME_KEY, trimmedName);
        setUserName(trimmedName);
      }
      setIsEditingName(false);
    } catch (error) {
      console.error('Error saving name:', error);
      Alert.alert('Error', 'Failed to save name');
    }
  };

  const handleCancelEditName = () => {
    loadStats(); // Reload the saved name
    setIsEditingName(false);
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Clear All History',
      'This will permanently delete all your climb analyses. This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllAnalyses();
              loadStats();
              Alert.alert('Success', 'All history has been cleared');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear history');
            }
          },
        },
      ]
    );
  };

  const handleExportData = async () => {
    try {
      const analyses = await getAllAnalyses();
      const waitlistData = await AsyncStorage.getItem('@training_waitlist');
      
      const exportData = {
        analyses,
        waitlist: waitlistData ? JSON.parse(waitlistData) : [],
        exportDate: new Date().toISOString(),
        stats: {
          totalClimbs,
          averageScore,
          highestScore,
        },
      };

      const jsonString = JSON.stringify(exportData, null, 2);
      
      await Share.share({
        message: `BetaBreak Data Export\n\nTotal Climbs: ${totalClimbs}\nAverage Score: ${averageScore.toFixed(1)}\n\nFull data: ${jsonString}`,
        title: 'BetaBreak Data Export',
      });
    } catch (error) {
      console.error('Error exporting data:', error);
      Alert.alert('Error', 'Failed to export data');
    }
  };

  const handleAbout = () => {
    Alert.alert(
      'About BetaBreak',
      'BetaBreak is an AI-powered climbing technique analysis app.\n\nVersion: 1.0.0\n\nDeveloped with ❤️ for climbers',
      [{ text: 'OK' }]
    );
  };

  const SettingItem = ({
    icon,
    title,
    subtitle,
    onPress,
    destructive = false,
    showBadge = false,
    badgeCount = 0,
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress: () => void;
    destructive?: boolean;
    showBadge?: boolean;
    badgeCount?: number;
  }) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingLeft}>
        <View style={[styles.settingIconBg, destructive && styles.settingIconBgDestructive]}>
          <Ionicons 
            name={icon as any} 
            size={20} 
            color={destructive ? Colors.dark.error : Colors.dark.primary} 
          />
        </View>
        <View style={styles.settingText}>
          <Text style={[styles.settingTitle, destructive && styles.settingTitleDestructive]}>
            {title}
          </Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <View style={styles.settingRight}>
        {showBadge && badgeCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badgeCount}</Text>
          </View>
        )}
        <Ionicons name="chevron-forward" size={20} color={Colors.dark.textSecondary} />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.avatarContainer}
            onPress={handleChangeProfilePicture}
            onLongPress={profilePictureUri ? handleRemoveProfilePicture : undefined}
            activeOpacity={0.8}
          >
            {profilePictureUri ? (
              <View style={styles.avatarWrapper}>
                <Image source={{ uri: profilePictureUri }} style={styles.avatarImage} />
                <View style={styles.avatarEditBadge}>
                  <Ionicons name="camera" size={16} color="#FFFFFF" />
                </View>
              </View>
            ) : (
              <View style={styles.avatarWrapper}>
                <LinearGradient
                  colors={[Colors.dark.primary, Colors.dark.glow]}
                  style={styles.avatar}
                >
                  <Ionicons name="person" size={48} color="#FFFFFF" />
                </LinearGradient>
                <View style={styles.avatarEditBadge}>
                  <Ionicons name="camera" size={16} color="#FFFFFF" />
                </View>
              </View>
            )}
          </TouchableOpacity>
          
          {/* Name Section */}
          {isEditingName ? (
            <View style={styles.nameEditContainer}>
              <TextInput
                style={styles.nameInput}
                value={userName}
                onChangeText={setUserName}
                placeholder="Enter your name"
                placeholderTextColor={Colors.dark.textSecondary}
                autoFocus={true}
                maxLength={30}
              />
              <View style={styles.nameEditButtons}>
                <TouchableOpacity
                  style={styles.nameEditButton}
                  onPress={handleCancelEditName}
                >
                  <Ionicons name="close" size={20} color={Colors.dark.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.nameEditButton, styles.nameEditButtonSave]}
                  onPress={handleSaveName}
                >
                  <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity onPress={handleEditName} style={styles.nameContainer}>
              <Text style={styles.userName}>{userName}</Text>
              <Ionicons name="pencil" size={16} color={Colors.dark.primary} style={styles.editIcon} />
            </TouchableOpacity>
          )}
          
          <Text style={styles.userSubtitle}>Keep crushing! 🧗</Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalClimbs}</Text>
            <Text style={styles.statLabel}>Climbs</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{averageScore.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Avg Score</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{highestScore.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Best</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          <View style={styles.settingsCard}>
            <SettingItem
              icon="analytics"
              title="View History"
              subtitle="See all your analyses"
              onPress={() => router.push('/(tabs)/analyze')}
            />
            <View style={styles.separator} />
            <SettingItem
              icon="trending-up"
              title="View Progress"
              subtitle="Track your improvement"
              onPress={() => router.push('/progress')}
            />
            <View style={styles.separator} />
            <SettingItem
              icon="add-circle"
              title="Analyze New Video"
              subtitle="Record or upload a climb"
              onPress={() => router.push('/(tabs)')}
            />
          </View>
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>
          
          <View style={styles.settingsCard}>
            <SettingItem
              icon="cloud-upload"
              title="Export Data"
              subtitle="Share or backup your data"
              onPress={handleExportData}
            />
            <View style={styles.separator} />
            <SettingItem
              icon="mail"
              title="Training Waitlist"
              subtitle="Emails collected for launch"
              onPress={() => router.push('/(tabs)/training')}
              showBadge={true}
              badgeCount={totalWaitlistEmails}
            />
            <View style={styles.separator} />
            <SettingItem
              icon="trash"
              title="Clear All History"
              subtitle="Delete all climb analyses"
              onPress={handleClearHistory}
              destructive={true}
            />
          </View>
        </View>

        {/* App Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Info</Text>
          
          <View style={styles.settingsCard}>
            <SettingItem
              icon="information-circle"
              title="About BetaBreak"
              subtitle="Version & info"
              onPress={handleAbout}
            />
            <View style={styles.separator} />
            <SettingItem
              icon="help-circle"
              title="Help & Support"
              subtitle="Get help using the app"
              onPress={() => Alert.alert('Help', 'For support, please contact: marvin.tai.us@gmail.com')}
            />
          </View>
        </View>

        {/* App Version */}
        <Text style={styles.versionText}>BetaBreak v1.0.0</Text>
        <Text style={styles.footerText}>Made with ❤️ for climbers</Text>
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
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.dark.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: Colors.dark.primary,
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.dark.background,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  editIcon: {
    marginTop: 4,
  },
  nameEditContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 8,
  },
  nameInput: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    borderWidth: 2,
    borderColor: Colors.dark.primary,
    width: '80%',
    marginBottom: 12,
  },
  nameEditButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  nameEditButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.dark.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.dark.border,
  },
  nameEditButtonSave: {
    backgroundColor: Colors.dark.primary,
    borderColor: Colors.dark.primary,
  },
  userSubtitle: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.dark.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    fontWeight: '600',
  },
  section: {
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  settingsCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  settingIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingIconBgDestructive: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  settingTitleDestructive: {
    color: Colors.dark.error,
  },
  settingSubtitle: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    fontWeight: '500',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  separator: {
    height: 1,
    backgroundColor: Colors.dark.border,
    marginLeft: 68,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 20,
    fontWeight: '600',
  },
  footerText: {
    textAlign: 'center',
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 8,
    fontWeight: '500',
  },
});
