// Le cadre reprend le thème, les polices et les marges sûres de l'application (spec §29).
import { theme } from '../../ui/theme.svelte.ts';

/** La valeur en pixels d'une marge sûre (env() ne se lit pas dans un cadre sur iPhone). */
function marge(nom: string): string {
  const sonde = document.createElement('div');
  sonde.style.paddingTop = `var(${nom}, 0px)`;
  document.body.append(sonde);
  const px = getComputedStyle(sonde).paddingTop;
  sonde.remove();
  return px;
}

const regles = (f: CSSStyleSheet): CSSRule[] => { try { return [...f.cssRules]; } catch { return []; } };

export function habiller(cible: Document): void {
  const racine = cible.documentElement;
  racine.dataset.theme = theme.mode === 'jour' ? 'light' : 'dark';
  racine.style.setProperty('--haut-sur', marge('--haut-sûr'));
  racine.style.setProperty('--bas-sur', marge('--bas-sûr'));
  if (cible.getElementById('polices')) return;
  const style = cible.createElement('style');
  style.id = 'polices';
  style.textContent = [...document.styleSheets].flatMap(regles)
    .filter((r) => r instanceof CSSFontFaceRule && /Newsreader|Geist/.test(r.cssText)).map((r) => r.cssText).join('\n');
  cible.head.append(style);
}
