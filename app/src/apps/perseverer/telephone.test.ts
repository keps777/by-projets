import { describe, expect, it } from 'vitest';
import { lienAppel, lienWhatsApp, numeroWhatsApp } from './telephone.ts';

describe('numéros', () => {
  it('garde le + pour appeler', () => {
    expect(lienAppel('+237 6 99 00 11 22')).toBe('tel:+237699001122');
    expect(lienAppel('(514) 555-0199')).toBe('tel:5145550199');
    expect(lienAppel('')).toBeNull();
    expect(lienAppel('abc')).toBeNull();
  });
  it('ouvre WhatsApp seulement avec un indicatif sûr', () => {
    expect(lienWhatsApp('+237 699 00 11 22')).toBe('https://wa.me/237699001122');
    expect(numeroWhatsApp('0033 6 12 34 56 78')).toBe('33612345678');
    expect(numeroWhatsApp('+44 (0)20 7946 0000')).toBe('442079460000');
    expect(numeroWhatsApp('514 555 0199')).toBe('15145550199');
    expect(numeroWhatsApp('1-514-555-0199')).toBe('15145550199');
    expect(numeroWhatsApp('06 12 34 56 78')).toBeNull();
    expect(numeroWhatsApp('699001122')).toBeNull();
  });
});
