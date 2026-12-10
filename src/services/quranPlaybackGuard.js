/**
 * Marks an intentional queue reset or track switch.
 * PlaybackQueueEnded fires for those too, and must not be treated as
 * the surah finishing.
 */
let epoch = 0;
let held = false;
let onQueueCleared = null;

export const setQueueClearedHandler = (handler) => {
  onQueueCleared = typeof handler === 'function' ? handler : null;
};

export const notifyQueueCleared = () => {
  if (typeof onQueueCleared === 'function') onQueueCleared();
};

export const beginQueueChange = () => {
  epoch += 1;
  held = true;
  return epoch;
};

export const endQueueChange = (token) => {
  setTimeout(() => {
    if (epoch === token) held = false;
  }, 600);
};

export const isQueueChangeInProgress = () => held;

/** A finished surah still has its track. A reset or a switch does not. */
export const shouldHandleNaturalQueueEnd = (queueLength) => {
  if (held) return false;
  return queueLength > 0;
};

let resumeAfterInterruption = false;

export const noteInterruption = ({ wasPlaying, permanent }) => {
  resumeAfterInterruption = Boolean(wasPlaying) && !permanent;
};

export const consumeInterruptionResume = () => {
  const resume = resumeAfterInterruption;
  resumeAfterInterruption = false;
  return resume;
};
