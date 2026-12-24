// Seules ces adresses peuvent être ouvertes (spec §37). Vérifiées à la saisie et encore à l'affichage.
const APPS = ['whatsapp', 'tg', 'fb-messenger', 'facetime', 'facetime-audio', 'sgnl', 'instagram', 'snssdk1233', 'linkedin', 'youtube', 'vnd.youtube',
  'googlegmail', 'googledrive', 'googledocs', 'notion', 'zoomus', 'zoommtg', 'msteams', 'slack', 'discord', 'spotify', 'canva', 'capcut', 'claude', 'chatgpt'];

/** Une adresse sans « schéma: » : « claude.ai », « exemple.com:8080/page ». */
const HOTE_NU = /^[^\s/:?#@]+\.[^\s/:?#@]{2,}(:\d+)?([/?#]|$)/;

/** L'adresse prête à ouvrir, ou null si elle n'est pas permise. */
export function adresseSure(saisie: unknown): string | null {
  if (typeof saisie !== 'string') return null;
  const brut = saisie.trim();
  // Les navigateurs ignorent tabulations et retours à la ligne au milieu d'une adresse : on les refuse d'emblée.
  if (!brut || brut.length > 2000 || /[\u0000-\u001f\u007f]/.test(brut)) return null;
  const texte = HOTE_NU.test(brut) ? `https://${brut}` : brut;
  const schema = /^([a-z][a-z0-9+.-]*):/i.exec(texte)?.[1].toLowerCase();
  if (!schema) return null;
  if (schema === 'http' || schema === 'https') {
    if (/\s/.test(texte) || !/^https?:\/\//i.test(texte)) return null;
    try {
      const u = new URL(texte);
      return u.hostname && !u.username && !u.password ? u.href : null;
    } catch { return null; }
  }
  if (schema === 'tel' || schema === 'sms') return /^(tel|sms):[+\d\s().*#-]*(\?.*)?$/i.test(texte) ? texte : null;
  if (schema === 'mailto') return /^mailto:([^\s<>"]+@[^\s<>"]+)?$/i.test(texte) ? texte : null;
  return APPS.includes(schema) && !/[\s<>"]/.test(texte) ? texte : null;
}

export const estWeb = (url: string): boolean => /^https?:/i.test(url);

/** Chiffres d'un numéro (avec « + » en tête s'il y en a un). */
export const numeroNet = (tel: string): string => (tel.trim().startsWith('+') ? '+' : '') + tel.replace(/\D/g, '');

/** https://wa.me/… seulement si le numéro porte son indicatif (« + » ou « 00 ») : on ne le devine pas. */
export function lienWhatsApp(tel: string): string | null {
  const n = numeroNet(tel);
  const chiffres = n.startsWith('+') ? n.slice(1) : n.startsWith('00') ? n.slice(2) : '';
  return chiffres.length >= 8 && chiffres.length <= 15 ? `https://wa.me/${chiffres}` : null;
}

export function lienTel(tel: string, schema: 'tel' | 'sms' = 'tel'): string | null {
  const n = numeroNet(tel);
  return n.replace('+', '').length >= 3 ? `${schema}:${n}` : null;
}
