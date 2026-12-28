<script lang="ts">
  // Un projet, un chemin : un rond par jour ; prier le jour, ou le cocher à la main.
  import Coque from '../../commun/Coque.svelte';
  import FeuilleProjet from '../composants/FeuilleProjet.svelte';
  import Verset from '../composants/Verset.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ecrireProjet, projets } from '../magasin.svelte.ts';
  import { basculerJour, fini, jourCourant } from '../projets.ts';
  import { chemin, trace } from '../dessins.ts';
  import { ETAPES, VERSETS } from '../contenu.ts';
  import { NOMS_MOMENTS } from '../modele.ts';
  import { jourCourt, prier, ui } from '../etat.svelte.ts';
  import { lancerChrono } from '../chrono.svelte.ts';

  let { id }: { id: string } = $props();
  const jour = $derived(aujourdhui());
  const p = $derived(projets().find((x) => x.id === id));
  const route = $derived(chemin(p?.jours ?? 0));
  const courant = $derived(p ? jourCourant(p, jour) : 0);
  const faitAujourdhui = $derived(!!p?.faits.includes(jour));
  let feuille = $state<string | null>(null);

  const action = $derived(!p ? null : fini(p) ? { label: 'Nouveau projet', onclick: () => (feuille = 'nouveau') }
    : { label: faitAujourdhui ? `Jour ${courant} prié. Prier encore` : `Prier le jour ${courant}`, onclick: () => (ui.libre ? lancerChrono(p.mode) : prier(p.mode)) });
</script>

<Coque titre={p?.nom ?? 'Projet'} retour="/priere/projets" {action}>
  {#if p}
    <p class="petit mode">{NOMS_MOMENTS[p.mode]} · commencé le {jourCourt(p.cree)}</p>
    <div class="route" style:aspect-ratio="392 / {route.hauteur}">
      <svg viewBox="0 0 392 {route.hauteur}" aria-hidden="true">
        <path d={trace(route.cases, p.jours)} fill="none" stroke="var(--trait)" stroke-width="3" />
        <path d={trace(route.cases, courant)} fill="none" stroke="var(--encre)" stroke-width="3" />
      </svg>
      {#each route.cases as c (c.n)}
        {#if (c.n - 1) % 7 === 0}
          <span class="etape sf" style:top="{((c.y - 46) / route.hauteur) * 100}%">{ETAPES[p.mode][((c.n - 1) / 7) % ETAPES[p.mode].length]}</span>
        {/if}
        <button type="button" style:left="{(c.x / 392) * 100}%" style:top="{(c.y / route.hauteur) * 100}%"
          class:fait={c.n <= p.faits.length} class:ici={!fini(p) && !faitAujourdhui && c.n === courant}
          aria-pressed={c.n <= p.faits.length} aria-label="Jour {c.n}" onclick={() => ecrireProjet(basculerJour(p, c.n, jour))}><i>{c.n}</i></button>
      {/each}
    </div>
    <div class="carte verset"><Verset verset={VERSETS.chemin} /></div>
    <button type="button" class="lien gris modifier" onclick={() => (feuille = p.id)}>Modifier le projet</button>
  {:else}
    <p class="discret">Ce projet n’existe plus.</p>
    <a class="lien" href="/priere/projets">Voir mes projets</a>
  {/if}
  <FeuilleProjet id={feuille} fermer={() => (feuille = null)} fait={(n) => routeur.aller(`/priere/projet/${n}`, true)} />
</Coque>

<style>
  .mode { margin: -12px 0 0; }
  .route { position: relative; width: 100%; margin-top: 12px; flex: none; }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .etape { position: absolute; left: 0; right: 0; text-align: center; font-size: 19px; color: var(--gris); line-height: 1; }
  .route button { position: absolute; width: 44px; height: 44px; margin: -22px 0 0 -22px; padding: 0; background: none; border: 0; display: flex; align-items: center; justify-content: center; }
  i { width: 34px; height: 34px; border-radius: 17px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; font-style: normal; font-size: 14px; font-weight: 700; background: var(--papier); border: 1.5px solid var(--moyen); color: var(--gris); }
  .fait i { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .ici i { width: 40px; height: 40px; border-radius: 20px; background: var(--rouge); border: 3px solid var(--papier); outline: 1px solid var(--encre); color: var(--papier); }
  .verset { margin-top: 20px; }
  .modifier { align-self: center; flex: none; }
</style>
