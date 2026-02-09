/**
 * BetaBreak Theme - Climbing Technique Analysis App
 * Inspired by the logo's orange-to-blue gradient with climber silhouette
 */

import { Platform } from 'react-native';

// Logo-inspired color palette: Warm Orange → Cool Blue gradient
const warmOrange = '#FF7A3D';      // Warm side of logo
const vibrantOrange = '#FF9A56';   // Mid-warm tone
const electricBlue = '#4D9FFF';    // Cool side of logo
const deepBlue = '#2E7FD9';        // Deep blue accent
const glowOrange = '#FFB380';      // Glow effect

export const Colors = {
  light: {
    text: '#11181C',
    background: '#FFFFFF',
    tint: electricBlue,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: electricBlue,
    primary: warmOrange,
    secondary: electricBlue,
    accent: deepBlue,
    card: '#F8F9FA',
    border: '#E5E7EB',
  },
  dark: {
    text: '#FFFFFF',
    textSecondary: '#A8B2BF',
    background: '#0A0A0F',          // Darker, richer black
    backgroundSecondary: '#141419',  // Subtle elevation
    tint: electricBlue,
    icon: '#9BA1A6',
    tabIconDefault: '#6B7280',
    tabIconSelected: electricBlue,
    
    // Primary gradient colors from logo
    primary: warmOrange,             // Warm orange (left side)
    secondary: electricBlue,         // Electric blue (right side)
    accent: deepBlue,                // Deep blue accent
    
    // Gradient array for multi-color gradients
    gradientWarm: [warmOrange, vibrantOrange, glowOrange],
    gradientCool: [electricBlue, deepBlue],
    gradientFull: [warmOrange, vibrantOrange, electricBlue, deepBlue],
    
    // UI elements
    card: '#1A1A1F',
    cardBackground: '#1A1A1F',       // Alias for card
    cardHighlight: '#222228',
    border: '#2D2D35',
    
    // Status colors with warmer tones
    success: '#10B981',
    warning: '#FFB347',  // Warmer warning (orange tone)
    error: '#FF6B6B',    // Softer red
    
    // Special highlight colors
    glow: glowOrange,
    climberSilhouette: '#1a1a1a',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
