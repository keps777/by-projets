// Le contenu de départ est public dans le code mais chiffré (AES-256-GCM puis gzip) : il ne s'ouvre qu'avec la clé du compte.
import type { Base } from './depot.ts';

export const ADRESSE_CONTENU = '/chemin/contenu.bin?v=1';
const octets = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

export async function dechiffrer(paquet: Uint8Array<ArrayBuffer>, cle: string): Promise<Base> {
  const k = await crypto.subtle.importKey('raw', octets(cle), 'AES-GCM', false, ['decrypt']);
  const clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: paquet.subarray(0, 12) }, k, paquet.subarray(12));
  const flux = new Blob([clair]).stream().pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(flux).text()) as Base;
}

export async function ouvrirContenu(cle: string): Promise<Base> {
  const rep = await fetch(ADRESSE_CONTENU);
  if (!rep.ok) throw new Error(`contenu : ${rep.status}`);
  return dechiffrer(new Uint8Array(await rep.arrayBuffer()), cle);
}
