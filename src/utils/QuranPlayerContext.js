import React, { createContext, useContext } from 'react';
import useQuranPlayer from '../hooks/useQuranPlayer';

const QuranPlayerContext = createContext(null);

export const QuranPlayerProvider = ({ children }) => {
  const player = useQuranPlayer();

  return (
    <QuranPlayerContext.Provider value={player}>
      {children}
    </QuranPlayerContext.Provider>
  );
};

export const useQuranPlayerContext = () => {
  const context = useContext(QuranPlayerContext);
  if (!context) {
    throw new Error('useQuranPlayerContext must be used within a QuranPlayerProvider');
  }
  return context;
};

export const useGlobalQuranPlayer = () => {
  const player = useQuranPlayerContext();
  return {
    player,
    activeChapterMeta: player?.currentMeta,
    activeReciterName: player?.currentMeta?.reciterName || 'Mishary Rashid Alafasy',
  };
};

export default QuranPlayerContext;
