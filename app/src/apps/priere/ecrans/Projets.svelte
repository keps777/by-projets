<script lang="ts">
  // Ce que je porte dans la durée : le premier projet en cadran, les autres en dessous.
  import Coque from '../../commun/Coque.svelte';
  import FeuilleProjet from '../composants/FeuilleProjet.svelte';
  import FeuilleObjectif from '../composants/FeuilleObjectif.svelte';
  import Objectifs from '../composants/Objectifs.svelte';
  import { objectifs, projetRelie } from '../objectifs-ll.svelte.ts';
  import { creerRetraites, retraitesDu } from '../retraites-ll.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { projets } from '../magasin.svelte.ts';
  import { fini, jourCourant } from '../projets.ts';
  import { point } from '../dessins.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  // En cours d'abord (le plus récent en tête), les finis à la fin.
  const liste = $derived(projets().reverse().sort((a, b) => Number(fini(a)) - Number(fini(b))));
  const premier = $derived(liste[0]);
  let feuille = $state<string | null>(null), objectif = $state<string | null>(null);
  const suivis = $derived(objectifs());
  const relie = $derived(!!projetRelie());
  const retraites = $derived(retraitesDu(jour));

  const traits = $derived.by(() => {
    if (!premier) return [];
    const n = premier.jours, faits = premier.faits.length, courant = jourCourant(premier, jour);
    return Array.from({ length: n }, (_, i) => ({
      de: point(165, 124, -90 + (i * 360) / n), a: point(165, 154, -90 + (i * 360) / n),
      couleur: i < faits ? 'var(--encre)' : i === courant - 1 ? 'var(--rouge)' : 'var(--trait)', large: Math.min(13, 600 / n)
    }));
  });
</script>

<Coque titre="Ce que je porte." surtitre="Objectifs et projets" action={{ label: 'Nouvel objectif', desactive: !relie, onclick: () => (objectif = 'nouveau') }} secondaire={{ label: 'Nouveau projet', onclick: () => (feuille = 'nouveau') }} onglets={onglets('projets')}>
  <h2 class="rubrique titre">Objectifs de temps</h2>
  {#if relie && !retraites}
    <button type="button" class="carte" onclick={() => creerRetraites(10, 15)}><span class="sf vide-titre">10 retraites de 15 min par jour</span><span class="petit">Toucher pour ajouter ce projet.</span></button>
  {/if}
  {#if suivis.length}
    <Objectifs liste={suivis} ouvrir={(id) => (objectif = id)} />
  {:else if relie}
    <button type="button" class="carte" onclick={() => (objectif = 'nouveau')}><span class="sf vide-titre">Aucun objectif</span><span class="petit">Par jour, par semaine, par mois, ou un total avant une date.</span></button>
  {:else}
    <p class="discret">Relie le point « PA » à un projet dans les Réglages de Luther Life pour te fixer un objectif.</p>
  {/if}

  <h2 class="rubrique titre suite">Défis en jours</h2>
  {#if premier}
    <a class="cadran" href="/priere/projet/{premier.id}" aria-label="{premier.nom} : jour {jourCourant(premier, jour)} sur {premier.jours}">
      <svg viewBox="0 0 330 330" aria-hidden="true">
        {#each traits as t, i (i)}<path d="M{t.de[0].toFixed(1)} {t.de[1].toFixed(1)}L{t.a[0].toFixed(1)} {t.a[1].toFixed(1)}" stroke={t.couleur} stroke-width={t.large} stroke-linecap="round" />{/each}
      </svg>
      <div><b>{fini(premier) ? '✓' : jourCourant(premier, jour)}</b><span class="petit">{fini(premier) ? `${premier.jours} jours accomplis` : `jour sur ${premier.jours}`}</span><span class="nom sf">{premier.nom}</span></div>
    </a>
    <div class="autres">
      {#each liste.slice(1) as p (p.id)}
        <a class="carte" href="/priere/projet/{p.id}">
          <span class="tete"><span class="sf">{p.nom}</span><span class="petit">{fini(p) ? 'accompli' : `jour ${jourCourant(p, jour)}`}</span></span>
          <span class="barre" aria-hidden="true">{#each { length: 24 } as _, i (i)}<i class:plein={i < Math.round((24 * p.faits.length) / p.jours)}></i>{/each}</span>
        </a>
      {/each}
    </div>
  {:else}
    <button type="button" class="carte" onclick={() => (feuille = 'nouveau')}><span class="sf vide-titre">Aucun projet</span><span class="petit">Quelques jours (7, 21, 40, 90) pour un merci, un fardeau, une attente.</span></button>
  {/if}
  <FeuilleProjet id={feuille} fermer={() => (feuille = null)} fait={(id) => routeur.aller(`/priere/projet/${id}`)} />
  <FeuilleObjectif id={objectif} fermer={() => (objectif = null)} />
</Coque>

<style>
  .titre { flex: none; margin: 0 0 10px; font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; }
  .vide-titre { display: block; font-size: 22px; }
  .titre.suite { margin-top: 26px; }
  .cadran { display: block; position: relative; width: 100%; max-width: 310px; margin: 0 auto; flex: none; color: var(--encre); text-decoration: none; }
  svg { display: block; width: 100%; }
  .cadran div { position: absolute; inset: 18%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
  b { font-family: var(--serif); font-weight: 500; font-size: 76px; line-height: 1; }
  .nom { margin-top: 10px; font-size: 22px; line-height: 1.2; overflow-wrap: anywhere; }
  .autres { display: flex; flex-direction: column; gap: 10px; margin-top: 24px; }
  .tete { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
  .tete .sf { font-size: 21px; min-width: 0; overflow-wrap: anywhere; }
  .barre { display: flex; gap: 3px; margin-top: 11px; }
  i { flex: 1; height: 5px; border-radius: 3px; background: var(--trait); }
  i.plein { background: var(--encre); }
</style>
