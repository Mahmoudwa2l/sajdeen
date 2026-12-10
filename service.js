import TrackPlayer, { Event, State } from './src/utils/trackPlayerSafe';
import {
  beginQueueChange,
  endQueueChange,
  notifyQueueCleared,
  noteInterruption,
  consumeInterruptionResume,
} from './src/services/quranPlaybackGuard';

let remoteNextHandler = null;
let remotePrevHandler = null;

export const setRemoteNavigationHandlers = (onNext, onPrev) => {
  remoteNextHandler = onNext;
  remotePrevHandler = onPrev;
};

/**
 * Background audio playback service registered outside the React component tree.
 * Handles lock screen, Control Center, Android notification shade, and Bluetooth hardware events.
 */
export default async function PlaybackService() {
  // Remote Play event (lock screen / Bluetooth play button)
  TrackPlayer.addEventListener(Event.RemotePlay, async () => {
    console.log('[RNTP Service] RemotePlay event received');
    try {
      await TrackPlayer.play();
    } catch (e) {
      console.warn('[RNTP Service] RemotePlay error:', e);
    }
  });

  // Remote Pause event (lock screen / Bluetooth pause button)
  TrackPlayer.addEventListener(Event.RemotePause, async () => {
    console.log('[RNTP Service] RemotePause event received');
    try {
      await TrackPlayer.pause();
    } catch (e) {
      console.warn('[RNTP Service] RemotePause error:', e);
    }
  });

  // Remote Stop event
  TrackPlayer.addEventListener(Event.RemoteStop, async () => {
    console.log('[RNTP Service] RemoteStop event received');
    const queueToken = beginQueueChange();
    try {
      await TrackPlayer.pause();
      await TrackPlayer.reset();
      notifyQueueCleared();
    } catch (e) {
      console.warn('[RNTP Service] RemoteStop error:', e);
    }
    endQueueChange(queueToken);
  });

  // Remote Next Track event
  TrackPlayer.addEventListener(Event.RemoteNext, async () => {
    console.log('[RNTP Service] RemoteNext event received');
    if (typeof remoteNextHandler === 'function') {
      remoteNextHandler();
    } else {
      console.warn('[RNTP Service] RemoteNext ignored: playback owner is not mounted');
    }
  });

  // Remote Previous Track event
  TrackPlayer.addEventListener(Event.RemotePrevious, async () => {
    console.log('[RNTP Service] RemotePrevious event received');
    if (typeof remotePrevHandler === 'function') {
      remotePrevHandler();
    } else {
      console.warn('[RNTP Service] RemotePrevious ignored: playback owner is not mounted');
    }
  });

  // Remote Seek event
  TrackPlayer.addEventListener(Event.RemoteSeek, async (event) => {
    console.log('[RNTP Service] RemoteSeek event received:', event.position);
    try {
      await TrackPlayer.seekTo(event.position);
    } catch (e) {
      console.warn('[RNTP Service] RemoteSeek error:', e);
    }
  });

  // Remote Duck / Interruption event (phone calls, Siri, alarms)
  TrackPlayer.addEventListener(Event.RemoteDuck, async (event) => {
    console.log('[RNTP Service] RemoteDuck event received:', event);
    try {
      if (event.permanent || event.paused) {
        let wasPlaying = false;
        try {
          const playback = await TrackPlayer.getPlaybackState();
          const state = playback?.state ?? playback;
          wasPlaying = state === State.Playing;
        } catch (e) {}
        noteInterruption({ wasPlaying, permanent: Boolean(event.permanent) });
        await TrackPlayer.pause();
        return;
      }
      if (consumeInterruptionResume()) {
        await TrackPlayer.play();
      }
    } catch (e) {
      console.warn('[RNTP Service] RemoteDuck error:', e);
    }
  });
}
