import AsyncStorage from '@react-native-async-storage/async-storage';
import * as VideoThumbnails from 'expo-video-thumbnails';
import * as FileSystem from 'expo-file-system/legacy';

const STORAGE_KEY = '@analysis_history';

export interface SavedAnalysis {
  id: string;
  videoUri: string;
  thumbnailBase64: string;
  date: string;
  betaScore: number;
  completionMessage: string;
  skillBreakdowns: Array<{
    name: string;
    score: number;
    icon: string;
  }>;
  strengths: Array<{
    title: string;
    description: string;
  }>;
  areasForImprovement: Array<{
    title: string;
    description: string;
    severity: 'high' | 'medium' | 'low';
  }>;
  // User-added details
  grade?: string;
  notes?: string;
  location?: string;
  routeName?: string;
}

/**
 * Generate thumbnail from video and convert to base64
 */
async function generateThumbnail(videoUri: string): Promise<string> {
  try {
    const result = await VideoThumbnails.getThumbnailAsync(videoUri, {
      time: 0,
      quality: 0.5,
    });

    if (result && result.uri) {
      const base64 = await FileSystem.readAsStringAsync(result.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      // Clean up temporary thumbnail
      await FileSystem.deleteAsync(result.uri, { idempotent: true });
      
      return base64;
    }
  } catch (error) {
    console.error('Error generating thumbnail:', error);
  }
  
  return ''; // Return empty string if thumbnail generation fails
}

/**
 * Save analysis result to local storage
 */
export async function saveAnalysis(
  videoUri: string,
  analysisData: {
    overallScore: number;
    completionMessage: string;
    skillBreakdowns: Array<{
      name: string;
      score: number;
      icon: string;
    }>;
    strengths: Array<{
      title: string;
      description: string;
    }>;
    areasForImprovement: Array<{
      title: string;
      description: string;
      severity: 'high' | 'medium' | 'low';
    }>;
  }
): Promise<string> {
  try {
    // Generate thumbnail
    const thumbnailBase64 = await generateThumbnail(videoUri);
    
    // Create saved analysis object
    const savedAnalysis: SavedAnalysis = {
      id: Date.now().toString(),
      videoUri,
      thumbnailBase64,
      date: new Date().toISOString(),
      betaScore: analysisData.overallScore,
      completionMessage: analysisData.completionMessage,
      skillBreakdowns: analysisData.skillBreakdowns,
      strengths: analysisData.strengths,
      areasForImprovement: analysisData.areasForImprovement,
    };
    
    // Get existing analyses
    const existing = await getAllAnalyses();
    
    // Add new analysis at the beginning (most recent first)
    const updated = [savedAnalysis, ...existing];
    
    // Save to storage
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    
    console.log('Analysis saved successfully:', savedAnalysis.id);
    return savedAnalysis.id;
  } catch (error) {
    console.error('Error saving analysis:', error);
    throw error;
  }
}

/**
 * Get all saved analyses
 */
export async function getAllAnalyses(): Promise<SavedAnalysis[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error('Error loading analyses:', error);
    return [];
  }
}

/**
 * Get a single analysis by ID
 */
export async function getAnalysisById(id: string): Promise<SavedAnalysis | null> {
  try {
    const analyses = await getAllAnalyses();
    return analyses.find(a => a.id === id) || null;
  } catch (error) {
    console.error('Error loading analysis:', error);
    return null;
  }
}

/**
 * Update analysis details (grade, notes, etc.)
 */
export async function updateAnalysisDetails(
  id: string,
  updates: {
    grade?: string;
    notes?: string;
    location?: string;
    routeName?: string;
  }
): Promise<void> {
  try {
    const analyses = await getAllAnalyses();
    const index = analyses.findIndex(a => a.id === id);
    
    if (index === -1) {
      throw new Error('Analysis not found');
    }
    
    // Update the analysis with new details
    analyses[index] = {
      ...analyses[index],
      ...updates,
    };
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(analyses));
    console.log('Analysis details updated:', id);
  } catch (error) {
    console.error('Error updating analysis details:', error);
    throw error;
  }
}

/**
 * Delete an analysis by ID
 */
export async function deleteAnalysis(id: string): Promise<void> {
  try {
    const analyses = await getAllAnalyses();
    const filtered = analyses.filter(a => a.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    console.log('Analysis deleted:', id);
  } catch (error) {
    console.error('Error deleting analysis:', error);
    throw error;
  }
}

/**
 * Clear all analyses (for testing/reset)
 */
export async function clearAllAnalyses(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    console.log('All analyses cleared');
  } catch (error) {
    console.error('Error clearing analyses:', error);
    throw error;
  }
}

