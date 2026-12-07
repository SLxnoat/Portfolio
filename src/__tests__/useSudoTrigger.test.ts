import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSudoTrigger } from '../hooks/useSudoTrigger';

describe('useSudoTrigger', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('triggers callback when "sudo" is typed on window', () => {
    const onTrigger = vi.fn();
    renderHook(() => useSudoTrigger(onTrigger));

    act(() => {
      for (const ch of ['s', 'u', 'd', 'o']) {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true }));
      }
    });

    expect(onTrigger).toHaveBeenCalledTimes(1);
  });

  it('ignores keystrokes when focus is inside INPUT, TEXTAREA, or SELECT', () => {
    const onTrigger = vi.fn();
    renderHook(() => useSudoTrigger(onTrigger));

    const input = document.createElement('input');
    const textarea = document.createElement('textarea');
    const select = document.createElement('select');
    document.body.append(input, textarea, select);

    act(() => {
      for (const el of [input, textarea, select]) {
        for (const ch of ['s', 'u', 'd', 'o']) {
          el.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true }));
        }
      }
    });

    expect(onTrigger).not.toHaveBeenCalled();
    input.remove();
    textarea.remove();
    select.remove();
  });

  it('resets keystroke buffer after timeout window', () => {
    const onTrigger = vi.fn();
    renderHook(() => useSudoTrigger(onTrigger));

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 's', bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'u', bubbles: true }));
      vi.advanceTimersByTime(2500);
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'o', bubbles: true }));
    });

    expect(onTrigger).not.toHaveBeenCalled();
  });

  it('triggers callback after 5 rapid taps via handleSecretTap', () => {
    const onTrigger = vi.fn();
    const { result } = renderHook(() => useSudoTrigger(onTrigger));

    act(() => {
      for (let i = 0; i < 5; i++) {
        result.current.handleSecretTap();
      }
    });

    expect(onTrigger).toHaveBeenCalledTimes(1);
  });
});
