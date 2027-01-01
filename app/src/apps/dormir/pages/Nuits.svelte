<script lang="ts">
  // Les nuits (spec §50) : les moyennes de la semaine, puis chaque nuit.
  import { ajouterJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { nuits, reglages } from '../depot.svelte.ts';
  import { duree, heure, heureDe, journees, moyennes, tenue } from '../logique.ts';
  import { cible } from '../rapport.ts';
  import { onglets } from '../onglets.ts';

  const r = $derived(reglages());
  const js = $derived(journees(nuits()));
  const m = $derived(moyennes(js.filter((j) => j.jour > ajouterJours(aujourdhui(), -7)), r));
  const but = $derived(cible());
  const date = new Intl.DateTimeFormat('fr-CA', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const libelle = (j: string) => { const t = date.format(new Date(`${j}T12:00:00Z`)).replace(/ 1 /, ' 1er '); return t.charAt(0).toUpperCase() + t.slice(1); };
  const AVIS = ['', 'Mal', 'Correct', 'Bien'];
</script>

<Coque titre="Nuits" surtitre="Les 7 derniers jours" relief onglets={onglets('nuits')} action={{ label: 'Ajouter une nuit', onclick: () => routeur.aller('/dormir/nuit') }}>
  {#if m}
    <div class="epaisse"><dl>
      <div><dt>Durée moyenne</dt><dd>{duree(m.duree)}</dd></div>
      <div><dt>Nuits tenues</dt><dd>{m.tenues} / {m.nuits}</dd></div>
      <div><dt>Coucher moyen</dt><dd>{heure(m.coucher)}</dd></div>
      <div><dt>Lever moyen</dt><dd>{heure(m.lever)}</dd></div>
      <div class="large"><dt>Régularité du coucher</dt><dd>{m.nuits < 2 ? 'dès 2 nuits' : `± ${duree(m.regularite)}`}</dd></div>
    </dl></div>
  {/if}

  {#each js as j (j.jour)}
    <h2>{libelle(j.jour)} · {duree(j.duree)}{#if tenue(j, r)}<span class="tenue">{' · '}tenue</span>{/if}</h2>
    {#each j.nuits as n (n.coucher)}
      <a class="epaisse ligne-carte" href="/dormir/nuit?c={encodeURIComponent(n.coucher)}">
        <span class="corps"><strong>{heure(heureDe(n.coucher))} → {heure(heureDe(n.lever))}</strong>{#if n.qualite}<small>{AVIS[n.qualite]}</small>{/if}</span><span aria-hidden="true">›</span>
      </a>
    {/each}
  {:else}
    <p class="discret">Aucune nuit notée.</p>
  {/each}

  {#if but}<p class="discret">Chaque nuit compte dans « {but.nom} » de Luther Life.</p>{/if}
</Coque>

<style>
  dl { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 0; }
  .large { grid-column: 1 / -1; }
  dt { font-size: 12px; color: var(--gris); }
  dd { margin: 2px 0 0; font: 500 28px/1.1 var(--serif); }
  h2 { font-size: 18px; margin: 18px 0 10px; }
  .tenue { text-transform: none; color: var(--gris); font-size: 14px; }
</style>
