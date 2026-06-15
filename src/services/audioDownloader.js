import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';

const QURAN_AUDIO_DIR = FileSystem.documentDirectory + 'quran_audio/';

// Ensure base dir exists
const ensureDirExists = async () => {
  const info = await FileSystem.getInfoAsync(QURAN_AUDIO_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(QURAN_AUDIO_DIR, { intermediates: true });
  }
};

/**
 * Get internal local directory for a specific reciter & surah
 */
export const getSurahAudioDir = (reciterId, surahId) => {
  return `${QURAN_AUDIO_DIR}${reciterId}/surah_${surahId}/`;
};

/**
 * Check if the entire surah audio is downloaded
 * Since counting exact files is complex, we use a simple AsyncStorage flag
 * for completion.
 */
export const isSurahDownloaded = async (reciterId, surahId) => {
  try {
    const key = `downloaded_${reciterId}_${surahId}`;
    const value = await AsyncStorage.getItem(key);
    return value === 'true';
  } catch (e) {
    return false;
  }
};

/**
 * Get the local playback URI for an ayah.
 * Returns null if not downloaded.
 */
export const getLocalAudioUri = async (reciterId, surahId, ayahNumber) => {
  const dir = getSurahAudioDir(reciterId, surahId);
  const uri = `${dir}${ayahNumber}.mp3`;
  try {
    const info = await FileSystem.getInfoAsync(uri);
    return info.exists ? info.uri : null;
  } catch (e) {
    return null;
  }
};

/**
 * Download the complete surah
 * @param {string} reciterId 
 * @param {number} surahId 
 * @param {Array} verses - Verses array with number and audioUrl
 * @param {function} onProgress - Callback(percent)
 */
export const downloadSurahAudio = async (reciterId, surahId, verses, onProgress) => {
  await ensureDirExists();
  const dir = getSurahAudioDir(reciterId, surahId);

  // Ensure surah dir exists
  const dirInfo = await FileSystem.getInfoAsync(dir);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }

  let total = verses.length;
  let completed = 0;

  for (const verse of verses) {
    if (!verse.audioUrl) {
      completed++;
      onProgress(completed / total);
      continue;
    }
    
    // Formatting url if strictly required, but verse.audioUrl already works perfectly.
    // If verse.audioUrl is used for streaming, it must work for download.
    const fileUri = `${dir}${verse.number}.mp3`;
    const info = await FileSystem.getInfoAsync(fileUri);
    
    if (!info.exists) {
      try {
        await FileSystem.downloadAsync(verse.audioUrl, fileUri);
      } catch (e) {
        console.warn(`[audioDownloader] Failed to download ayah ${verse.number}`, e.message);
      }
    }
    
    completed++;
    onProgress(completed / total);
  }

  // Mark as fully downloaded in cache
  try {
     const key = `downloaded_${reciterId}_${surahId}`;
     await AsyncStorage.setItem(key, 'true');
  } catch (e) {}

  return true;
};

/**
 * Delete a downloaded surah
 */
export const deleteSurahAudio = async (reciterId, surahId) => {
  const dir = getSurahAudioDir(reciterId, surahId);
  try {
    const dirInfo = await FileSystem.getInfoAsync(dir);
    if (dirInfo.exists) {
      await FileSystem.deleteAsync(dir, { idempotent: true });
    }
    const key = `downloaded_${reciterId}_${surahId}`;
    await AsyncStorage.removeItem(key);
    return true;
  } catch (e) {
    return false;
  }
};
