import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '@/services/api';
import type { HealthStatus, LanguageCode, UserProfile } from '@/types';

interface AppContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  profile: UserProfile | null;
  setProfile: (profile: UserProfile | null) => void;
  refreshProfile: () => Promise<void>;
  backendHealth: HealthStatus | null;
  loadingInitial: boolean;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const LANG_STORAGE_KEY = 'udyamsakhi_lang';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'hi' || stored === 'mr' || stored === 'en') return stored;
    return 'en';
  });
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [backendHealth, setBackendHealth] = useState<HealthStatus | null>(null);
  const [loadingInitial, setLoadingInitial] = useState(true);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const data = await api.getProfile();
      setProfile(data);
      if (data?.preferred_language && !localStorage.getItem(LANG_STORAGE_KEY)) {
        setLanguageState(data.preferred_language);
      }
    } catch {
      // Backend might be warming up; keep graceful state
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [healthRes, profileRes] = await Promise.allSettled([
          api.health(),
          api.getProfile(),
        ]);
        if (!active) return;
        if (healthRes.status === 'fulfilled') setBackendHealth(healthRes.value);
        if (profileRes.status === 'fulfilled' && profileRes.value) {
          setProfile(profileRes.value);
        }
      } finally {
        if (active) setLoadingInitial(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        profile,
        setProfile,
        refreshProfile,
        backendHealth,
        loadingInitial,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
