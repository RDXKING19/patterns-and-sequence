// src/core/audio/useAudio.js
import { useCallback, useEffect, useRef, useState } from 'react';
import { narrate, stopAudio, setMuted, isMuted, prepareAudio } from '../../utils/audio.js';

/**
 * Hook exposing playNarration / stop and global audio-enabled state.
 * Mirrors the reference repo's audio hook API.
 */
export function useAudio() {
  const [audioEnabled, setAudioEnabledState] = useState(!isMuted());
  const activeRef = useRef(null); // token to cancel in-flight narration

  useEffect(() => {
    setMuted(!audioEnabled);
  }, [audioEnabled]);

  useEffect(() => {
    const warmUp = () => {
      prepareAudio();
    };

    window.addEventListener('pointerdown', warmUp, { once: true, passive: true });
    window.addEventListener('keydown', warmUp, { once: true, passive: true });
    window.addEventListener('touchstart', warmUp, { once: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', warmUp);
      window.removeEventListener('keydown', warmUp);
      window.removeEventListener('touchstart', warmUp);
    };
  }, []);

  const playNarration = useCallback((segments, opts = {}) => {
    const token = Symbol('narration');
    activeRef.current = token;
    prepareAudio();

    return narrate(segments, {
      ...opts,
      shouldContinue: () => activeRef.current === token,
    });
  }, []);

  const stop = useCallback(() => {
    activeRef.current = null;
    stopAudio();
  }, []);

  const toggleAudio = useCallback(() => {
    setAudioEnabledState((prev) => {
      const next = !prev;
      if (!next) stopAudio();
      return next;
    });
  }, []);

  return { audioEnabled, toggleAudio, playNarration, stop };
}
