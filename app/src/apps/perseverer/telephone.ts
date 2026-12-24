// Numéros (spec §35) : l'application ouvre le téléphone ou WhatsApp, elle n'envoie rien.
const chiffres = (t: string): string => t.replace(/\D/g, '');

/** Lien d'appel, ou null sans numéro utilisable. */
export function lienAppel(tel: string): string | null {
  const n = chiffres(tel);
  if (n.length < 3) return null;
  return `tel:${tel.trim().startsWith('+') ? '+' : ''}${n}`;
}

/** Numéro international pour wa.me (sans « + »), ou null si l'indicatif manque. */
export function numeroWhatsApp(tel: string): string | null {
  const t = tel.trim().replace(/\(0\)/g, '');
  const n = chiffres(t);
  const international = t.startsWith('+') ? n : n.startsWith('00') ? n.slice(2) : null;
  if (international !== null) return /^[1-9]\d{6,14}$/.test(international) ? international : null;
  // Sans indicatif : seul le format nord-américain se reconnaît sans risque de se tromper de pays.
  if (/^1?[2-9]\d{2}[2-9]\d{6}$/.test(n)) return n.length === 10 ? `1${n}` : n;
  return null;
}

export const lienWhatsApp = (tel: string): string | null => {
  const n = numeroWhatsApp(tel);
  return n ? `https://wa.me/${n}` : null;
};
