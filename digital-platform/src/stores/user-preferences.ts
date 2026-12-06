import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Theme } from '@prisma/client';

interface UserPreferencesState {
  theme: Theme;
  language: string;
  dataSaverMode: boolean;
  reducedMotion: boolean;
  adultContentVisible: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  
  setTheme: (theme: Theme) => void;
  setLanguage: (language: string) => void;
  setDataSaverMode: (enabled: boolean) => void;
  setReducedMotion: (enabled: boolean) => void;
  setAdultContentVisible: (visible: boolean) => void;
  setEmailNotifications: (enabled: boolean) => void;
  setPushNotifications: (enabled: boolean) => void;
  
  reset: () => void;
}

const defaultPreferences = {
  theme: 'SYSTEM' as Theme,
  language: 'en',
  dataSaverMode: false,
  reducedMotion: false,
  adultContentVisible: false,
  emailNotifications: true,
  pushNotifications: false,
};

export const useUserPreferences = create<UserPreferencesState>()(
  persist(
    (set) => ({
      ...defaultPreferences,
      
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      setDataSaverMode: (enabled) => set({ dataSaverMode: enabled }),
      setReducedMotion: (enabled) => set({ reducedMotion: enabled }),
      setAdultContentVisible: (visible) => set({ adultContentVisible: visible }),
      setEmailNotifications: (enabled) => set({ emailNotifications: enabled }),
      setPushNotifications: (enabled) => set({ pushNotifications: enabled }),
      
      reset: () => set(defaultPreferences),
    }),
    {
      name: 'user-preferences',
    }
  )
);