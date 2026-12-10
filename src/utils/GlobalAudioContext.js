/**
 * GlobalAudioContext.js
 * ─────────────────────────────────────────────────────────────
 * Lightweight state tracking whether SurahScreen is active
 * and whether the user dismissed the persistent mini-player.
 * Audio playback state itself is read directly from
 * react-native-track-player hooks (single source of truth).
 * ─────────────────────────────────────────────────────────────
 */
import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

const GlobalAudioContext = createContext(null);

export const GlobalAudioProvider = ({ children }) => {
  const [isSurahScreenOpen, setIsSurahScreenOpen] = useState(false);
  const [miniPlayerDismissed, setMiniPlayerDismissed] = useState(false);

  const setSurahScreenActive = useCallback((active) => {
    setIsSurahScreenOpen(Boolean(active));
  }, []);

  const dismissMiniPlayer = useCallback(() => {
    setMiniPlayerDismissed(true);
  }, []);

  const undismissMiniPlayer = useCallback(() => {
    setMiniPlayerDismissed(false);
  }, []);

  const value = useMemo(() => ({
    isSurahScreenOpen,
    setSurahScreenActive,
    miniPlayerDismissed,
    dismissMiniPlayer,
    undismissMiniPlayer,
  }), [isSurahScreenOpen, setSurahScreenActive, miniPlayerDismissed, dismissMiniPlayer, undismissMiniPlayer]);

  return (
    <GlobalAudioContext.Provider value={value}>
      {children}
    </GlobalAudioContext.Provider>
  );
};

export const useGlobalAudio = () => {
  const context = useContext(GlobalAudioContext);
  if (!context) {
    throw new Error('useGlobalAudio must be used within a GlobalAudioProvider');
  }
  return context;
};

export default GlobalAudioContext;
