import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeColors, ThemePreset } from '../types';
import { THEME_PRESETS } from '../constants/theme';

interface ThemeState {
  preset: ThemePreset;
  colors: ThemeColors;
  setPreset: (preset: ThemePreset) => Promise<void>;
  loadSavedTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set) => ({
  preset: 'obsidian',
  colors: THEME_PRESETS.obsidian.colors,

  setPreset: async (preset: ThemePreset) => {
    const selected = THEME_PRESETS[preset] || THEME_PRESETS.obsidian;
    set({ preset, colors: selected.colors });
    try {
      await AsyncStorage.setItem('@vault_theme_preset', preset);
    } catch (e) {
      console.warn('Failed to save theme preset:', e);
    }
  },

  loadSavedTheme: async () => {
    try {
      const saved = await AsyncStorage.getItem('@vault_theme_preset');
      if (saved && (saved in THEME_PRESETS)) {
        const preset = saved as ThemePreset;
        set({ preset, colors: THEME_PRESETS[preset].colors });
      }
    } catch (e) {
      console.warn('Failed to load saved theme:', e);
    }
  },
}));
