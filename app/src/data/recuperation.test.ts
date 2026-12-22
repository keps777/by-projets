import { describe, expect, it } from 'vitest';
import { lireLien } from './recuperation.ts';

describe('lireLien', () => {
  it('reconnaît un lien de récupération', () => {
    expect(lireLien('#access_token=a&refresh_token=r&type=recovery&expires_in=3600'))
      .toEqual({ type: 'recuperation', access_token: 'a', refresh_token: 'r' });
  });
  it('signale un lien expiré', () => {
    expect(lireLien('#error=access_denied&error_code=otp_expired')).toEqual({ type: 'expire' });
  });
  it('ignore les autres adresses', () => {
    expect(lireLien('')).toBeNull();
    expect(lireLien('#section')).toBeNull();
    expect(lireLien('#access_token=a&refresh_token=r&type=signup')).toBeNull();
  });
});
