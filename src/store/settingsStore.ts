import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AppSettings, DEFAULT_SETTINGS, SensitivityLevel } from '../types';

interface SettingsState extends AppSettings {
  updateSensitivity: (s: SensitivityLevel) => void;
  updateBaselineWindow: (w: number) => void;
  updateDetectionWindow: (w: number) => void;
  updateZScoreCap: (z: number) => void;
  togglePeerFilter: () => void;
  updateStreamingInterval: (ms: number) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      updateSensitivity: (sensitivity) => set({ sensitivity }),
      updateBaselineWindow: (baselineWindow) => set({ baselineWindow }),
      updateDetectionWindow: (detectionWindow) => set({ detectionWindow }),
      updateZScoreCap: (zScoreCap) => set({ zScoreCap }),
      togglePeerFilter: () => set((s) => ({ peerFilterEnabled: !s.peerFilterEnabled })),
      updateStreamingInterval: (streamingInterval) => set({ streamingInterval }),
      resetSettings: () => set(DEFAULT_SETTINGS),
    }),
    { name: 'bse_demo_settings' },
  ),
);
