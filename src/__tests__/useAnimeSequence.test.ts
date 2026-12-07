import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAnimeSequence } from '../hooks/useAnimeSequence';

const mockCancel = vi.fn();
const mockAnimate = vi.fn(() => ({ cancel: mockCancel }));

vi.mock('animejs', () => ({
  animate: (...args: unknown[]) => mockAnimate(...(args as [])),
  stagger: vi.fn(() => 0),
}));

describe('useAnimeSequence', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    mockAnimate.mockClear();
    mockCancel.mockClear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('runs animejs stagger on matching targets and cancels on unmount', () => {
    const container = document.createElement('div');
    const item = document.createElement('div');
    item.setAttribute('data-anime', 'test');
    container.appendChild(item);

    const ref = { current: container };
    const { unmount } = renderHook(() => useAnimeSequence(ref, { selector: '[data-anime="test"]' }));

    expect(mockAnimate).toHaveBeenCalledTimes(1);
    unmount();
    expect(mockCancel).toHaveBeenCalledTimes(1);
  });

  it('skips animejs animation when prefers-reduced-motion: reduce is enabled', () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const container = document.createElement('div');
    const item = document.createElement('div');
    item.setAttribute('data-anime', 'test');
    container.appendChild(item);

    const ref = { current: container };
    renderHook(() => useAnimeSequence(ref, { selector: '[data-anime="test"]' }));

    expect(mockAnimate).not.toHaveBeenCalled();
    expect(item.style.opacity).toBe('1');
  });
});
