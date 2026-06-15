import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  BOOKMARKS: 'dua:bookmarks',
};

/**
 * Get all bookmarked Duas.
 * Returns an array of dua objects { id, savedAt }.
 */
export const getSavedDuas = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.BOOKMARKS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/**
 * Toggle a bookmark for a specific Dua.
 * @param {string} duaId - The unique ID of the Dua.
 * @returns {Promise<Array>} The updated bookmarks array.
 */
export const toggleSavedDua = async (duaId) => {
  const bookmarks = await getSavedDuas();
  const exists = bookmarks.some((b) => b.id === duaId);
  
  const updated = exists
    ? bookmarks.filter((b) => b.id !== duaId)
    : [...bookmarks, { id: duaId, savedAt: Date.now() }];
    
  await AsyncStorage.setItem(KEYS.BOOKMARKS, JSON.stringify(updated));
  return updated;
};

/**
 * Check if a specific Dua is bookmarked.
 * @param {Array} bookmarks - The array of bookmarked Duas.
 * @param {string} duaId - The unique ID of the Dua.
 * @returns {boolean} True if bookmarked.
 */
export const isDuaSaved = (bookmarks, duaId) => {
  return bookmarks.some((b) => b.id === duaId);
};
