import { describe, expect, it, vi, beforeEach } from 'vitest';
import { AudioController } from '../../src/audio/AudioController.js';

function createFakeAudioFactory({ asyncResolve = false } = {}) {
  const instances = [];
  let resolveNextPlay = null;

  const createAudio = (src) => {
    const listeners = {};
    const instance = {
      src,
      preload: '',
      autoplay: true,
      muted: false,
      currentTime: 0,
      paused: true,
      play: vi.fn(() => {
        instance.paused = false;
        if (asyncResolve) {
          return new Promise((resolve) => {
            resolveNextPlay = resolve;
          });
        }
        return Promise.resolve();
      }),
      pause: vi.fn(() => {
        instance.paused = true;
      }),
      load: vi.fn(),
      addEventListener: (evt, fn) => {
        listeners[evt] = fn;
      },
      removeEventListener: (evt) => {
        delete listeners[evt];
      },
      emit: (evt) => listeners[evt]?.(),
    };
    instances.push(instance);
    return instance;
  };

  return {
    createAudio,
    instances,
    resolveLastPlay: () => resolveNextPlay?.(),
  };
}

describe('AudioController', () => {
  const manifest = {
    clip_a: { id: 'clip_a', path: '/assets/audio/a.mp3', text: 'Clip A' },
    clip_b: { id: 'clip_b', path: '/assets/audio/b.mp3', text: 'Clip B' },
    hint_a: { id: 'hint_a', path: '/assets/audio/hint_a.mp3', text: 'Hint A' },
  };

  beforeEach(() => {
    globalThis.Audio = function MockAudio() {};
  });

  it('plays a clip and stops previous narration when starting a new one (no overlap)', async () => {
    const factory = createFakeAudioFactory();
    const ctrl = new AudioController({ manifest, createAudio: factory.createAudio });

    await ctrl.play('clip_a');
    expect(ctrl.getState().isPlaying).toBe(true);
    expect(ctrl.getState().activeAudioId).toBe('clip_a');

    await ctrl.play('clip_b');
    expect(factory.instances[0].pause).toHaveBeenCalled();
    expect(ctrl.getState().activeAudioId).toBe('clip_b');
    expect(ctrl.getState().isPlaying).toBe(true);
  });

  it('aborts late-resolving play() when user navigates away or skips a phase', async () => {
    const factory = createFakeAudioFactory({ asyncResolve: true });
    const ctrl = new AudioController({ manifest, createAudio: factory.createAudio });

    const epoch1 = ctrl.beginNavigation();
    const playPromise = ctrl.play('clip_a', { epoch: epoch1 });

    // User immediately skips to next phase before clip_a finishes loading
    ctrl.beginNavigation();
    factory.resolveLastPlay();

    const started = await playPromise;
    expect(started).toBe(false);
    expect(factory.instances[0].pause).toHaveBeenCalled();
    expect(ctrl.getState().isPlaying).toBe(false);
  });

  it('ignores calls carrying an outdated skipped-phase epoch', async () => {
    const factory = createFakeAudioFactory();
    const ctrl = new AudioController({ manifest, createAudio: factory.createAudio });

    const oldEpoch = ctrl.beginNavigation();
    ctrl.beginNavigation(); // skipped ahead

    const started = await ctrl.play('clip_a', { epoch: oldEpoch });
    expect(started).toBe(false);
    expect(factory.instances).toHaveLength(0);
  });

  it('preload() caches audio silently without calling play()', () => {
    const factory = createFakeAudioFactory();
    const ctrl = new AudioController({ manifest, createAudio: factory.createAudio });

    ctrl.preload('clip_a');
    expect(factory.instances).toHaveLength(1);
    expect(factory.instances[0].autoplay).toBe(false);
    expect(factory.instances[0].play).not.toHaveBeenCalled();
  });

  it('deduplicates rapid identical triggers unless forceReplay is true', async () => {
    const factory = createFakeAudioFactory();
    const ctrl = new AudioController({ manifest, createAudio: factory.createAudio });

    const first = await ctrl.play('clip_a');
    const duplicate = await ctrl.play('clip_a');
    const forced = await ctrl.play('clip_a', { forceReplay: true });

    expect(first).toBe(true);
    expect(duplicate).toBe(false);
    expect(forced).toBe(true);
  });

  it('stops playback when muted and stays silent until unmuted', async () => {
    const factory = createFakeAudioFactory();
    const ctrl = new AudioController({ manifest, createAudio: factory.createAudio });

    await ctrl.play('clip_a');
    ctrl.setMuted(true);
    expect(ctrl.getState().isPlaying).toBe(false);

    const mutedPlay = await ctrl.play('clip_b');
    expect(mutedPlay).toBe(false);
  });
});
