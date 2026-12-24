// Copier puis ouvrir, dans le même geste (Safari n'ouvre et ne copie que pendant l'appui).
import { adresseSure, estWeb } from './adresses.ts';

/** Copie synchrone (encore la plus fiable quand un nouvel onglet prend la main juste après). */
function copierTout(texte: string): boolean {
  if (typeof document === 'undefined') return false;
  const z = document.createElement('textarea');
  z.value = texte;
  z.setAttribute('readonly', '');
  z.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  const avant = document.activeElement as HTMLElement | null;
  document.body.appendChild(z);
  z.select();
  z.setSelectionRange(0, texte.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  z.remove();
  avant?.focus?.({ preventScroll: true });
  return ok;
}

/** Ouvre une adresse permise, sans donner la main à la page ouverte. Rend false si l'adresse est refusée. */
export function ouvrir(url: string): boolean {
  const sure = adresseSure(url);
  if (!sure) return false;
  const a = document.createElement('a');
  a.href = sure;
  a.rel = 'noopener noreferrer';
  if (estWeb(sure)) a.target = '_blank';
  document.body.appendChild(a);
  a.click();
  a.remove();
  return true;
}

/** Copie `texte` (s'il y en a) puis ouvre `url`. Rend false si la copie a échoué : on n'ouvre alors rien. */
export async function copierEtOuvrir(texte: string, url: string): Promise<boolean> {
  if (!texte) return ouvrir(url);
  if (copierTout(texte)) return ouvrir(url);
  try { await navigator.clipboard.writeText(texte); } catch { return false; }
  return ouvrir(url);
}
