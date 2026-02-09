/**
 * API Configuration for BetaBreak
 * 
 * To use AI for video analysis:
 * 1. Get your Gemini API key from https://makersuite.google.com/app/apikey
 * 2. Set the EXPO_PUBLIC_GEMINI_API_KEY environment variable
 * 3. Or directly set it in this file (not recommended for production)
 */

export const API_CONFIG = {
  // Google Gemini API Configuration (Primary)
  GEMINI_API_KEY: 'AIzaSyCPQdGippb7jnkXQGuMZCkSwcvolb037N0',
  GEMINI_MODEL: 'gemini-3-flash-preview',
  
  // Claude API Configuration (Backup/Alternative)
  CLAUDE_API_KEY: process.env.EXPO_PUBLIC_CLAUDE_API_KEY || '',
  CLAUDE_MODEL: 'claude-3-5-sonnet-20241022',
  MAX_TOKENS: 2048,
  
  // App configuration
  APP_NAME: 'BetaBreak',
  APP_VERSION: '1.0.0',
  
  // Feature flags
  ENABLE_MOCK_ANALYSIS: true, // Set to false when API key is configured
  ENABLE_VIDEO_UPLOAD: true,
  ENABLE_TRAINING_PLANS: true,
  
  // Video analysis settings
  MAX_FRAMES_PER_VIDEO: 15, // Number of frames to extract from video
  FRAME_QUALITY: 0.8, // Quality of extracted frames (0-1)
};

export default API_CONFIG;

