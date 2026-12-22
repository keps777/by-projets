<script lang="ts">
  import { routeur } from '../../routeur.svelte.ts';
  import Coque from '../commun/Coque.svelte';
  import { onglets } from './onglets.ts';
  import { rencontres } from './etat.svelte.ts';
  import { chercher } from './suite.ts';
  import { nbPoints, titreRefs, type Rencontre } from './modele.ts';
  import { duree } from './texte.ts';
  import { jourMois, moisLong } from './dates.ts';

  let q = $state(routeur.params.get('q') ?? '');
  const tout = $derived(rencontres());
  const trouvees = $derived(chercher(tout, q));
  const mois = $derived.by(() => {
    const m = new Map<string, Rencontre[]>();
    for (const r of trouvees) { const k = moisLong(r.jour); m.set(k, [...(m.get(k) ?? []), r]); }
    return [...m];
  });
  // L'extrait montre le point qui répond à la recherche.
  const extrait = (r: Rencontre) => {
    const points = r.blocs.flatMap((b) => b.points.map((p) => p.t));
    const mot = q.trim().toLowerCase();
    return (mot && points.find((t) => t.toLowerCase().includes(mot))) || points[0] || r.libre || r.priere || '';
  };
  const chercherMot = (v: string) => { q = v; routeur.definir('q', v || null); };
</script>

<Coque titre="Relire." surtitre="Mon cahier" onglets={onglets('cahier')} action={{ label: 'Coller une méditation', onclick: () => routeur.aller('/rdqd/coller') }}>
  {#if tout.length}
    <input type="search" class="champ" aria-label="Chercher dans le cahier" placeholder="Un mot, un verset, une date…" value={q} oninput={(e) => chercherMot(e.currentTarget.value)} />
    {#each mois as [nom, liste] (nom)}
      <h2>{nom}</h2>
      <div class="filets">
        {#each liste as r (r.id)}
          <a class="page" href={`/rdqd/page/${r.id}`}>
            <span class="rubrique">{jourMois(r.jour)}{r.secondes ? ` · ${duree(r.secondes)}` : ''}{nbPoints(r.blocs) ? ` · ${nbPoints(r.blocs)} point${nbPoints(r.blocs) > 1 ? 's' : ''}` : ''}</span>
            <strong>{titreRefs(r.blocs) || 'Page libre'}</strong>
            <span class="extrait">{extrait(r)}</span>
          </a>
        {/each}
      </div>
    {:else}
      <p class="discret vide">Rien avec « {q} ».</p>
    {/each}
  {:else}
    <p class="ecriture">Ton cahier est vide. Chaque rencontre terminée s’y range toute seule.</p>
    <p class="discret vide">Tu as déjà des méditations écrites ailleurs ? Colle-les ici.</p>
  {/if}
</Coque>

<style>
  h2 { font-size: 22px; margin: 24px 0 6px; padding-bottom: 6px; border-bottom: 1px solid var(--encre); }
  .page { display: flex; flex-direction: column; gap: 3px; padding: 14px 0; text-decoration: none; color: var(--encre); min-width: 0; }
  strong { font-family: var(--serif); font-size: 20px; font-weight: 500; }
  .extrait { font-size: 14px; color: var(--gris); display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
  .vide { margin-top: 16px; }
</style>
