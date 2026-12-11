import { useEffect, useState, useCallback } from 'react';
import { audioController } from '../audio/AudioController.js';

/**
 * Subscribe to the centralized AudioController and bind component-level unmount cleanup.
 */
export function useAudio() {
  const [audioState, setAudioState] = useState(() => audioController.getState());

  useEffect(() => {
    return audioController.subscribe(setAudioState);
  }, []);

  const play = useCallback((audioId, options) => {
    return audioController.play(audioId, options);
  }, []);

  const replay = useCallback(
    (fallbackAudioId) => {
      const idToPlay = fallbackAudioId || audioController.activeAudioId;
      if (!idToPlay) return Promise.resolve(false);
      return audioController.play(idToPlay, { forceReplay: true });
    },
    []
  );

  const stop = useCallback(() => {
    audioController.stopAll({ preserveEpoch: true });
  }, []);

  const toggleMute = useCallback(() => {
    audioController.setMuted();
  }, []);

  return {
    ...audioState,
    play,
    replay,
    stop,
    toggleMute,
    beginNavigation: () => audioController.beginNavigation(),
  };
}

/**
 * Automatically plays a view's narration for the current navigation epoch,
 * cancelling safely if the component unmounts or view key changes.
 *
 * @param {string|null} audioId
 * @param {Array<unknown>} deps
 */
export function useSceneNarration(audioId, deps = []) {
  useEffect(() => {
    const epoch = audioController.beginNavigation();
    if (audioId) {
      audioController.play(audioId, { epoch });
    }
    return () => {
      audioController.stopAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioId, ...deps]);
}
