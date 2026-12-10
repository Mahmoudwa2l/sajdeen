import React, { createContext, useContext } from 'react';
import useQuranPlayer from '../hooks/useQuranPlayer';
import SurahAudioPlayer from '../components/SurahAudioPlayer/SurahAudioPlayer';

const QuranPlayerContext = createContext(null);

export const QuranPlayerProvider = ({ children }) => {
  const player = useQuranPlayer();
  const session = player.session;

  return (
    <QuranPlayerContext.Provider value={player}>
      {children}
      <SurahAudioPlayer
        ref={player.bindPlayer}
        visible={player.fullPlayerVisible}
        onClose={player.closeFullPlayer}
        surahNumber={session.surahNumber || 1}
        surahName={session.surahName}
        surahNameArabic={session.surahNameArabic}
        reciterSlug={session.reciterSlug}
        reciterName={session.reciterName}
        verses={session.verses}
        allChapters={session.allChapters}
        onSelectSurah={player.handleSelectSurah}
        onActiveAyahChange={player.setActiveAyah}
        onTimestampsLoaded={player.setTimestamps}
        onPlaybackSurahChange={player.notePlaybackSurah}
        playbackSessionRef={player.sessionRef}
      />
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
    activeChapterMeta: player?.session,
    activeReciterName: player?.session?.reciterName || 'Mishary Rashid Alafasy',
  };
};

export default QuranPlayerContext;
