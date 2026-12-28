<script lang="ts">
  // Prier jusqu'au bout : les projets en cours, puis les terminés.
  import Coque from '../../commun/Coque.svelte';
  import Cercles from '../composants/Cercles.svelte';
  import FeuilleProjet from '../composants/FeuilleProjet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { personnes, projets } from '../magasin.svelte.ts';
  import { avancement, engagees, enCours, sousTitre } from '../projets.ts';
  import { pluriel } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  const tous = $derived(projets());
  const actifs = $derived(tous.filter((p) => enCours(p, jour)));
  const finis = $derived(tous.filter((p) => !enCours(p, jour)));
  const gens = $derived(new Map(personnes().map((p) => [p.id, p.nom])));
  const part = (a: { fait: number; sur: number }) => (a.sur ? a.fait / a.sur : 0);
  const TEINTES = ['var(--encre)', 'var(--gris)', 'var(--moyen)'];
  let feuille = $state<string | null>(null);
</script>

<Coque titre="Prier jusqu’au bout" surtitre={`${pluriel(actifs.length, 'projet')} en cours`}
  action={{ label: 'Nouveau projet', onclick: () => (feuille = 'nouveau') }} onglets={onglets('projets')}>
  <Cercles parts={actifs.slice(0, 3).map((p) => part(avancement(p)))} n={engagees(actifs, (id) => gens.get(id))} />
  <div class="pile">
    {#each actifs as p, i (p.id)}
      {@const a = avancement(p)}
      <a class="carte rangee" href="/ensemble/projet/{p.id}">
        <i style:background={TEINTES[i] ?? 'var(--trait)'} aria-hidden="true"></i>
        <span class="corps"><strong class="sf">{p.nom}</strong><span class="petit">{sousTitre(p, jour)}</span></span>
        <span class="droite">{a.fait}/{a.sur}</span>
      </a>
    {:else}
      <p class="vide sf centre">Aucun projet en cours. Quelques jours, une chaîne d’heures, une veille : commence par un.</p>
    {/each}
  </div>
  {#if finis.length}
    <h2 class="rubrique section">Terminés</h2>
    <div class="pile">
      {#each finis as p (p.id)}
        {@const a = avancement(p)}
        <a class="carte rangee" href="/ensemble/projet/{p.id}"><span class="corps"><strong class="sf">{p.nom}</strong></span><span class="droite">{a.fait}/{a.sur}</span></a>
      {/each}
    </div>
  {/if}
  <FeuilleProjet id={feuille} fermer={() => (feuille = null)} fait={(id) => routeur.aller(`/ensemble/projet/${id}`)} />
</Coque>

<style>
  i { width: 6px; align-self: stretch; min-height: 34px; flex: none; border-radius: 3px; }
  .corps strong { font-weight: 500; font-size: 18px; }
  .vide { margin: 0; font-size: 21px; color: var(--gris); }
  h2 { font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; }
</style>
