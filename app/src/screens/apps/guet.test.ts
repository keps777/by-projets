// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DELAI, guetter } from './guet.ts';

let etat: DocumentVisibilityState = 'visible';
const basculer = (v: DocumentVisibilityState) => { etat = v; document.dispatchEvent(new Event('visibilitychange')); };

describe('le guet d’une application', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    etat = 'visible';
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => etat });
  });
  afterEach(() => vi.useRealTimers());

  it('propose un secours quand rien ne s’est ouvert', () => {
    const f = vi.fn();
    guetter(f);
    vi.advanceTimersByTime(DELAI);
    expect(f.mock.calls).toEqual([[true]]);
  });
  it('se tait quand l’application s’ouvre', () => {
    const f = vi.fn();
    guetter(f);
    basculer('hidden');
    basculer('visible');
    vi.advanceTimersByTime(DELAI);
    expect(f.mock.calls).toEqual([[false]]);
  });
  it('retire la proposition si l’application s’ouvre après coup', () => {
    const f = vi.fn();
    guetter(f);
    vi.advanceTimersByTime(DELAI);
    basculer('hidden');
    expect(f.mock.calls).toEqual([[true], [false]]);
  });
  it('ne dit plus rien après l’arrêt', () => {
    const f = vi.fn();
    guetter(f)();
    vi.advanceTimersByTime(DELAI);
    expect(f).not.toHaveBeenCalled();
  });
});
