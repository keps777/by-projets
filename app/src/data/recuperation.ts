// Lien « mot de passe oublié » : l'e-mail ramène à l'app avec les jetons dans le fragment de l'adresse (#…).
// Fonction pure, testée dans recuperation.test.ts.

export type LienRecu =
  | { type: 'recuperation'; access_token: string; refresh_token: string }
  | { type: 'expire' }
  | null;

export function lireLien(fragment: string): LienRecu {
  const p = new URLSearchParams(fragment.replace(/^#/, ''));
  if (p.get('error_code') || p.get('error')) return { type: 'expire' };
  const access_token = p.get('access_token');
  const refresh_token = p.get('refresh_token');
  if (p.get('type') !== 'recovery' || !access_token || !refresh_token) return null;
  return { type: 'recuperation', access_token, refresh_token };
}
