/**
 * Centralized Audio Controller — Intellia360 Grade 4, Module 1
 *
 * Enforces strict single-channel MP3 narration playback with:
 * - Zero overlapping audio
 * - Synchronous stopAll() & epoch cancellation on phase/slide/question changes
 * - Stale async playback protection (skipped phases & fast navigation)
 * - Duplicate rapid-trigger deduplication
 * - Non-playing preload cache
 * - No automatic browser speechSynthesis fallback
 */

export class AudioController {
  /**
   * @param {Object} [options]
   * @param {Record<string, { id: string, path: string, text: string }>} [options.manifest]
   * @param {(src: string) => HTMLAudioElement} [options.createAudio]
   */
  constructor({ manifest = {}, createAudio } = {}) {
    this.manifest = manifest;
    this.createAudio =
      createAudio ||
      ((src) => {
        const audio = new Audio(src);
        audio.preload = 'auto';
        audio.autoplay = false;
        return audio;
      });

    /** @type {HTMLAudioElement | null} */
    this.currentAudio = null;
    this.currentCleanup = null;

    this.navigationEpoch = 0;
    this.playbackToken = 0;

    this.activeAudioId = null;
    this.lastPlayedId = null;
    this.lastPlayedAt = 0;
    this.isPlaying = false;
    this.isMuted = false;
    this.status = 'idle'; // 'idle' | 'loading' | 'playing' | 'ended' | 'stopped' | 'unavailable'
    this.lastError = null;

    /** @type {Map<string, HTMLAudioElement>} */
    this.preloadCache = new Map();

    /** @type {Set<Function>} */
    this.listeners = new Set();
  }

  /**
   * Replace or register the audio manifest map.
   * @param {Record<string, { id: string, path: string, text: string }>} manifest
   */
  setManifest(manifest) {
    this.manifest = manifest || {};
  }

  /**
   * Subscribe to controller state changes.
   * @param {(state: ReturnType<AudioController['getState']>) => void} listener
   * @returns {() => void} unsubscribe
   */
  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getState() {
    const entry = this.activeAudioId ? this.manifest[this.activeAudioId] : null;
    return {
      isPlaying: this.isPlaying,
      isMuted: this.isMuted,
      activeAudioId: this.activeAudioId,
      activeText: entry?.text || '',
      status: this.status,
      navigationEpoch: this.navigationEpoch,
      lastError: this.lastError,
    };
  }

  notify() {
    const snapshot = this.getState();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }

  /**
   * Call immediately when navigating between phases, slides, simulations, or questions.
   * Increments navigationEpoch so any in-flight or queued narration from previous views aborts.
   */
  beginNavigation() {
    this.navigationEpoch += 1;
    this.stopAll({ preserveEpoch: true });
    return this.navigationEpoch;
  }

  /**
   * Immediately stops active playback and invalidates pending async play promises.
   * @param {{ preserveEpoch?: boolean }} [options]
   */
  stopAll({ preserveEpoch = false } = {}) {
    if (!preserveEpoch) {
      this.navigationEpoch += 1;
    }
    this.playbackToken += 1;

    if (this.currentCleanup) {
      this.currentCleanup();
      this.currentCleanup = null;
    }

    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
        this.currentAudio.src = '';
      } catch {
        // Ignore cleanup errors in non-DOM test environments
      }
      this.currentAudio = null;
    }

    this.isPlaying = false;
    this.activeAudioId = null;
    this.status = 'stopped';
    this.lastError = null;
    this.notify();
  }

  /**
   * Preloads an MP3 silently without ever starting playback.
   * @param {string} audioId
   */
  preload(audioId) {
    const entry = this.manifest[audioId];
    if (!entry || !entry.path || typeof Audio === 'undefined') return;
    if (this.preloadCache.has(audioId)) return;

    const audio = this.createAudio(entry.path);
    audio.autoplay = false;
    audio.muted = true;
    try {
      audio.load?.();
    } catch {
      // Ignore preload errors
    }
    this.preloadCache.set(audioId, audio);
  }

  /**
   * Toggle global mute without losing active epoch safety.
   * @param {boolean} [nextMuted]
   */
  setMuted(nextMuted) {
    this.isMuted = typeof nextMuted === 'boolean' ? nextMuted : !this.isMuted;
    if (this.currentAudio) {
      this.currentAudio.muted = this.isMuted;
    }
    if (this.isMuted && this.isPlaying) {
      this.stopAll({ preserveEpoch: true });
      return;
    }
    this.notify();
  }

  /**
   * Play a single narration clip by manifest ID.
   * Stops any existing narration before starting.
   *
   * @param {string} audioId
   * @param {Object} [options]
   * @param {number} [options.epoch] - Caller's captured navigationEpoch; aborts if stale
   * @param {boolean} [options.forceReplay] - Bypass duplicate rapid-trigger guard
   * @returns {Promise<boolean>} true if playback started, false if cancelled/muted/unavailable
   */
  async play(audioId, { epoch = this.navigationEpoch, forceReplay = false } = {}) {
    if (!audioId) return false;

    // Guard 1: Skipped phase or stale caller epoch must never play
    if (epoch !== this.navigationEpoch) {
      return false;
    }

    const entry = this.manifest[audioId];
    if (!entry || !entry.path) {
      this.stopAll({ preserveEpoch: true });
      this.activeAudioId = audioId;
      this.status = 'unavailable';
      this.lastError = `Missing audio manifest entry for "${audioId}"`;
      this.notify();
      return false;
    }

    // Guard 2: Deduplicate accidental double-triggers within 250ms
    const now = Date.now();
    if (
      !forceReplay &&
      this.lastPlayedId === audioId &&
      now - this.lastPlayedAt < 250 &&
      this.isPlaying
    ) {
      return false;
    }

    // Stop any previous audio synchronously before starting the next clip
    this.stopAll({ preserveEpoch: true });

    // Re-check epoch after stopAll
    if (epoch !== this.navigationEpoch) {
      return false;
    }

    this.lastPlayedId = audioId;
    this.lastPlayedAt = now;
    this.activeAudioId = audioId;

    if (this.isMuted) {
      this.status = 'idle';
      this.isPlaying = false;
      this.notify();
      return false;
    }

    if (typeof Audio === 'undefined') {
      this.status = 'unavailable';
      this.isPlaying = false;
      this.notify();
      return false;
    }

    const token = ++this.playbackToken;
    const audio = this.createAudio(entry.path);
    audio.autoplay = false;
    audio.muted = this.isMuted;

    this.currentAudio = audio;
    this.status = 'loading';
    this.lastError = null;
    this.notify();

    const onEnded = () => {
      if (token !== this.playbackToken || epoch !== this.navigationEpoch) return;
      this.isPlaying = false;
      this.status = 'ended';
      this.notify();
    };

    const onError = () => {
      if (token !== this.playbackToken || epoch !== this.navigationEpoch) return;
      this.isPlaying = false;
      this.status = 'unavailable';
      this.lastError = `Audio file not found or unreadable: ${entry.path}`;
      this.notify();
    };

    audio.addEventListener?.('ended', onEnded);
    audio.addEventListener?.('error', onError);

    this.currentCleanup = () => {
      audio.removeEventListener?.('ended', onEnded);
      audio.removeEventListener?.('error', onError);
    };

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        await playPromise;
      }

      // Guard 3: If user navigated or started another clip while play() was resolving, abort immediately
      if (token !== this.playbackToken || epoch !== this.navigationEpoch) {
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch {
          // ignore
        }
        return false;
      }

      this.isPlaying = true;
      this.status = 'playing';
      this.notify();
      return true;
    } catch (err) {
      if (token !== this.playbackToken || epoch !== this.navigationEpoch) {
        return false;
      }
      this.isPlaying = false;
      this.currentAudio = null;
      const isAutoplayBlocked =
        err?.name === 'NotAllowedError' ||
        /autoplay|user didn't interact|not allowed/i.test(err?.message || '');
      this.status = isAutoplayBlocked ? 'blocked' : 'unavailable';
      this.lastError = err?.message || 'Unable to play audio clip';
      this.notify();
      return false;
    }
  }
}

export const audioController = new AudioController();
