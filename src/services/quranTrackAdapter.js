// Import Image from React Native to resolve local fallback asset URIs for track artwork
import { Image } from 'react-native';

/**
 * Maps a single verse and surah/reciter metadata into a react-native-track-player Track format.
 *
 * @param {Object} verse - Verse item containing audioUrl, number / ayahNumber
 * @param {number} index - Index of the verse in the surah
 * @param {Object} meta - Metadata containing surahName, reciterName, artworkUri, etc.
 * @returns {Object} Track object compatible with react-native-track-player
 */
export const mapAyahToTrack = (verse, index, meta = {}) => {
  // Extract Ayah number from verse object or fall back to 1-based array index
  const ayahNumber = verse?.number ?? verse?.ayahNumber ?? index + 1;
  // Fall back to empty string if surahName is not supplied in metadata
  const surahName = meta.surahName || '';
  // Fall back to 'Sajdeen Quran' default reciter name if reciterName is absent
  const reciterName = meta.reciterName || 'Sajdeen Quran';

  // Determine track artwork URI from provided metadata or fallback local app icon asset
  let artwork;
  if (meta.artworkUri) {
    // Use custom artwork URI provided in metadata
    artwork = meta.artworkUri;
  } else {
    try {
      // Resolve default app icon image asset as fallback artwork URI for lock screen controls
      artwork = Image.resolveAssetSource(require('../../assets/icon.png')).uri;
    } catch (e) {
      // Set artwork undefined if asset resolution fails gracefully
      artwork = undefined;
    }
  }

  // Construct formatted title containing surah name and Ayah number for display in media controls
  const titleText = surahName
    ? `${surahName} • آية ${ayahNumber}`
    : `آية ${ayahNumber}`;

  // Assemble full Track object compatible with react-native-track-player schema
  const track = {
    id: verse?.id ? String(verse.id) : `ayah_${index}_${ayahNumber}`,
    url: verse?.localUri || verse?.audioUrl,
    title: titleText,
    artist: reciterName,
    album: surahName || 'القرآن الكريم',
    artwork,
    verseIndex: index,
    ayahNumber,
  };

  // Add dev-only validation guard checking for required metadata fields (title, artist, artwork) to prevent grayed out lock screen controls
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    const missingFields = [];
    if (!track.title || String(track.title).trim() === '') missingFields.push('title');
    if (!track.artist || String(track.artist).trim() === '') missingFields.push('artist');
    if (!track.artwork || String(track.artwork).trim() === '') missingFields.push('artwork');
    if (missingFields.length > 0) {
      // Emit console warning in development when track metadata is missing to alert developers without throwing runtime errors
      console.warn(
        `[quranTrackAdapter] Track ID "${track.id}" is missing required metadata fields (${missingFields.join(', ')}). Lock screen controls may be grayed out or hidden.`
      );
    }
  }

  return track;
};

/**
 * Maps an array of verses into an array of RNTP Track objects.
 *
 * @param {Array} verses 
 * @param {Object} meta 
 * @returns {Array} Array of Track objects
 */
export const mapSurahToTracks = (verses = [], meta = {}) => {
  // Filter verses that have valid audio sources before mapping to track objects
  return verses
    .filter(v => Boolean(v?.audioUrl || v?.localUri))
    .map((verse, index) => mapAyahToTrack(verse, index, meta));
};
