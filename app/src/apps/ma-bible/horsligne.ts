// Les deux traductions gardées sur l'appareil, en arrière-plan (cache `bible-v2`, celui du service worker).
export const FICHIERS = ['lsg', 'darby'].flatMap((v) => [...Array.from({ length: 66 }, (_, l) => `/bible/${v}/${l}.json`), `/bible/${v}/paragraphes.json`]);
let enCours: Promise<number> | null = null;

/** Nombre de fichiers déjà sur l'appareil. */
export async function presents(): Promise<number> {
  if (!('caches' in window)) return 0;
  const cache = await caches.open('bible-v2');
  let n = 0;
  for (const f of FICHIERS) if (await cache.match(f)) n++;
  return n;
}

/** Télécharge ce qui manque, un fichier à la fois ; s'arrête au premier échec (réseau). */
export function garderHorsLigne(): Promise<number> {
  enCours ??= (async () => {
    if (!('caches' in window)) return 0;
    const cache = await caches.open('bible-v2');
    let n = 0;
    for (const f of FICHIERS) {
      if (!(await cache.match(f))) {
        try { await cache.add(f); } catch { break; }
      }
      n++;
    }
    return n;
  })().finally(() => { enCours = null; });
  return enCours;
}
