<script lang="ts">
  import type { Jour } from '@core/types.ts';
  import { dateCourte, libelleJour } from '../dates.ts';
  import { entree, personne } from '../depot.ts';
  import { titreGeste } from '../logique.ts';
  import { montantVu } from '../montant.ts';
  import { typeDe, type Geste } from '../modele.ts';
  import Picto from './Picto.svelte';

  let { g, auj, voir = null }: { g: Geste; auj: Jour; voir?: boolean | null } = $props();
  const qui = $derived(personne(g.pour));
  const source = $derived(g.note ? entree(g.note) : null);
  const sous = $derived.by(() => {
    const base = source?.texte ?? (g.fait ? typeDe(g.quoi).nom : (qui?.lien ?? ''));
    return voir !== null && g.cents !== null ? `${base} · ${montantVu(g.cents, voir)}` : base;
  });
  const quand = $derived(g.fait ? dateCourte(g.jour) : g.jour < auj ? `en retard · ${dateCourte(g.jour)}` : libelleJour(g.jour, auj));
</script>

<a class="dn-carte dn-ligne" href={`/donner/geste/${g.id}`}>
  <span class="dn-rond"><Picto nom={g.quoi} /></span>
  <span class="dn-corps">
    <span class="dn-titre">{titreGeste(g, qui?.prenom ?? null)}</span>
    {#if sous}<span class="dn-sous">{sous}</span>{/if}
  </span>
  <span class="dn-droite">{quand}</span>
</a>

<style>
  .dn-sous { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; }
</style>
