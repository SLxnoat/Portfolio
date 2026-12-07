import { useCallback, useEffect, useRef } from 'react';
import { SUDO_CONFIG } from '../config/constants';

const IGNORED_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (IGNORED_TAGS.has(target.tagName)) return true;
  if (target.isContentEditable) return true;
  return false;
}

export interface UseSudoTriggerResult {
  handleSecretTap: () => void;
}

/**
 * Listens globally for the "sudo" keystroke sequence outside form controls
 * and exposes a 5-tap mobile/touch fallback handler.
 */
export function useSudoTrigger(onTrigger: () => void, enabled = true): UseSudoTriggerResult {
  const bufferRef = useRef<string>('');
  const bufferTimerRef = useRef<number | null>(null);
  const tapCountRef = useRef<number>(0);
  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const clearKeyBuffer = () => {
      bufferRef.current = '';
      if (bufferTimerRef.current !== null) {
        window.clearTimeout(bufferTimerRef.current);
        bufferTimerRef.current = null;
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isEditableElement(event.target)) return;
      if (event.key.length !== 1) return;

      bufferRef.current = (bufferRef.current + event.key.toLowerCase()).slice(
        -SUDO_CONFIG.SEQUENCE.length,
      );

      if (bufferTimerRef.current !== null) {
        window.clearTimeout(bufferTimerRef.current);
      }
      bufferTimerRef.current = window.setTimeout(clearKeyBuffer, SUDO_CONFIG.BUFFER_TIMEOUT_MS);

      if (bufferRef.current === SUDO_CONFIG.SEQUENCE) {
        clearKeyBuffer();
        onTrigger();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearKeyBuffer();
    };
  }, [enabled, onTrigger]);

  const handleSecretTap = useCallback(() => {
    if (!enabled) return;

    tapCountRef.current += 1;
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
    }

    if (tapCountRef.current >= SUDO_CONFIG.TAP_TARGET_COUNT) {
      tapCountRef.current = 0;
      tapTimerRef.current = null;
      onTrigger();
      return;
    }

    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
      tapTimerRef.current = null;
    }, SUDO_CONFIG.TAP_WINDOW_MS);
  }, [enabled, onTrigger]);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current !== null) {
        window.clearTimeout(tapTimerRef.current);
      }
    };
  }, []);

  return { handleSecretTap };
}
