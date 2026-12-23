// Remet le fichier CSV : partage de l'iPhone s'il accepte les fichiers, sinon téléchargement.
import { aujourdhui } from '../../data/temps.svelte.ts';
import { versCsv, type Exportable } from './logique/csv.ts';

export async function exporter(t: Exportable): Promise<void> {
  const nom = `finances-${aujourdhui()}.csv`;
  // La marque d'ordre des octets : les tableurs lisent alors les accents.
  const fichier = new File(['\uFEFF' + versCsv(t)], nom, { type: 'text/csv' });
  if (navigator.canShare?.({ files: [fichier] })) {
    try { await navigator.share({ files: [fichier] }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(fichier);
  const a = document.createElement('a');
  a.href = url; a.download = nom;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
