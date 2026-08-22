import { ThemeColors, ThemePreset } from '../types';

export const THEME_PRESETS: Record<ThemePreset, { name: string; colors: ThemeColors }> = {
  obsidian: {
    name: 'Obsidian OLED',
    colors: {
      primary: '#6366F1', // Indigo
      primaryLight: '#818CF8',
      primaryDark: '#4F46E5',
      accent: '#EC4899', // Pink
      background: '#090A0F', // Ultra deep black
      cardBg: '#12141D',
      cardBorder: '#1F2433',
      text: '#F8FAFC',
      textSecondary: '#94A3B8',
      textMuted: '#64748B',
      border: '#1E293B',
      success: '#10B981',
      warning: '#F59E0B',
      danger: '#EF4444',
      surface: '#1A1D2A',
      surfaceSubtle: '#0F111A',
      inputBg: '#161925',
      badgeBg: '#23283B',
      tabBarBg: '#0D0E15',
      overlayBg: 'rgba(5, 6, 10, 0.85)',
      gradientStart: '#6366F1',
      gradientEnd: '#9333EA',
    },
  },
  midnight: {
    name: 'Midnight Navy',
    colors: {
      primary: '#38BDF8', // Cyan
      primaryLight: '#7DD3FC',
      primaryDark: '#0284C7',
      accent: '#818CF8',
      background: '#0B1120',
      cardBg: '#131D33',
      cardBorder: '#1E2D4A',
      text: '#F1F5F9',
      textSecondary: '#94A3B8',
      textMuted: '#64748B',
      border: '#1E293B',
      success: '#34D399',
      warning: '#FBBF24',
      danger: '#F87171',
      surface: '#1B2744',
      surfaceSubtle: '#0F172A',
      inputBg: '#15213B',
      badgeBg: '#1E2D4C',
      tabBarBg: '#0A0F1D',
      overlayBg: 'rgba(8, 13, 24, 0.85)',
      gradientStart: '#0284C7',
      gradientEnd: '#6366F1',
    },
  },
  emerald: {
    name: 'Cyber Emerald',
    colors: {
      primary: '#10B981', // Emerald
      primaryLight: '#34D399',
      primaryDark: '#059669',
      accent: '#06B6D4',
      background: '#06130E',
      cardBg: '#0C2018',
      cardBorder: '#163528',
      text: '#ECFDF5',
      textSecondary: '#6EE7B7',
      textMuted: '#059669',
      border: '#133E2E',
      success: '#10B981',
      warning: '#F59E0B',
      danger: '#EF4444',
      surface: '#122E22',
      surfaceSubtle: '#091A13',
      inputBg: '#0E261D',
      badgeBg: '#173D2F',
      tabBarBg: '#05100B',
      overlayBg: 'rgba(4, 15, 10, 0.88)',
      gradientStart: '#059669',
      gradientEnd: '#0D9488',
    },
  },
  crimson: {
    name: 'Ruby Velvet',
    colors: {
      primary: '#F43F5E', // Rose
      primaryLight: '#FB7185',
      primaryDark: '#E11D48',
      accent: '#A855F7',
      background: '#12080D',
      cardBg: '#1F0E16',
      cardBorder: '#361524',
      text: '#FFF1F2',
      textSecondary: '#FDA4AF',
      textMuted: '#9F1239',
      border: '#3B1828',
      success: '#10B981',
      warning: '#F59E0B',
      danger: '#F43F5E',
      surface: '#2B131F',
      surfaceSubtle: '#170910',
      inputBg: '#24101A',
      badgeBg: '#3E192B',
      tabBarBg: '#0F060A',
      overlayBg: 'rgba(14, 5, 9, 0.88)',
      gradientStart: '#E11D48',
      gradientEnd: '#9333EA',
    },
  },
  light: {
    name: 'Crisp Ivory',
    colors: {
      primary: '#4F46E5',
      primaryLight: '#6366F1',
      primaryDark: '#4338CA',
      accent: '#EC4899',
      background: '#F8FAFC',
      cardBg: '#FFFFFF',
      cardBorder: '#E2E8F0',
      text: '#0F172A',
      textSecondary: '#475569',
      textMuted: '#94A3B8',
      border: '#E2E8F0',
      success: '#10B981',
      warning: '#F59E0B',
      danger: '#EF4444',
      surface: '#F1F5F9',
      surfaceSubtle: '#F8FAFC',
      inputBg: '#F1F5F9',
      badgeBg: '#EEF2FF',
      tabBarBg: '#FFFFFF',
      overlayBg: 'rgba(15, 23, 42, 0.6)',
      gradientStart: '#4F46E5',
      gradientEnd: '#7C3AED',
    },
  },
};

export const DEFAULT_FOLDER_COLORS = [
  '#6366F1', // Indigo
  '#38BDF8', // Cyan
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#8B5CF6', // Purple
  '#14B8A6', // Teal
  '#F43F5E', // Rose
];

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const RADIUS = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};
