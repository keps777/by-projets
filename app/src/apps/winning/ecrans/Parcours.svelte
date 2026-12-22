<script lang="ts">
  // « Ce que tu as semé » : une graine par conversation ; la liste permet de corriger ou retirer.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ETAPES, bilan, dateLongue, nomDuJour, nomEtape } from '../logique.ts';
  import { spirale } from '../dessins.ts';
  import { changerEtape, projets, retirerSemence, semences } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const liste = $derived(semences().sort((a, b) => a.v.jour.localeCompare(b.v.jour)));
  const total = $derived(bilan(liste.map((s) => s.v)));
  const graines = $derived(spirale(liste.length));
  const depuis = $derived(liste.length ? ` · depuis ${new Intl.DateTimeFormat('fr-CA', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(liste[0].v.jour + 'T12:00:00Z'))}` : '');
  const nomProjet = (id: string | null) => projets().find((p) => p.id === id)?.v.nom ?? '';
  let tout = $state(false), edite = $state<string | null>(null);
  const recentes = $derived([...liste].reverse());
  const choisie = $derived(liste.find((s) => s.id === edite));
</script>

<Coque surtitre="Parcours{depuis}" titre="Ce que tu as semé" onglets={onglets('parcours')}
  action={{ label: 'M’entraîner', onclick: () => routeur.aller('/winning/entrainement') }}>
  <svg class="dessin" viewBox="0 0 392 348" role="img" aria-label="{total.graines} graines semées, {total.conversations} conversations, {total.decisions} décisions">
    {#each graines as g, i (liste[i].id)}
      {#if i === graines.length - 1}<circle cx={g.x} cy={g.y} r={g.r + 2} class="ici" />
      {:else if liste[i].v.etape === 'seme'}<circle cx={g.x} cy={g.y} r={g.r * 0.8} class="graine" />
      {:else}
        {#if liste[i].v.etape === 'cru'}<circle cx={g.x} cy={g.y} r={g.r + 4} class="decision" />{/if}
        <circle cx={g.x} cy={g.y} r={g.r} class="conversation" />
      {/if}
    {:else}<circle cx="196" cy="174" r="9" class="ici" />{/each}
  </svg>
  <dl>
    <div><span class="signe graine-s" aria-hidden="true"></span><dt>{total.graines > 1 ? 'graines' : 'graine'}</dt><dd data-testid="graines">{total.graines}</dd></div>
    <div><span class="signe pleine-s" aria-hidden="true"></span><dt>{total.conversations > 1 ? 'conversations' : 'conversation'}</dt><dd data-testid="conversations">{total.conversations}</dd></div>
    <div><span class="signe decision-s" aria-hidden="true"></span><dt>{total.decisions > 1 ? 'décisions' : 'décision'}</dt><dd data-testid="decisions">{total.decisions}</dd></div>
  </dl>
  <blockquote class="ecriture">« J’ai planté, Apollos a arrosé, mais Dieu a fait croître, »</blockquote>
  <p class="note centre">1 Corinthiens 3:6</p>
  {#if liste.length}
    <div class="bloc">
      <p class="rubrique">Mes conversations</p>
      <div class="filets">
        {#each tout ? recentes : recentes.slice(0, 5) as s (s.id)}
          <button type="button" class="rang" onclick={() => (edite = s.id)}>
            <span>{nomDuJour(s.v.jour, auj)}{nomProjet(s.v.projet) ? ` · ${nomProjet(s.v.projet)}` : ''}</span><span class="discret">{nomEtape(s.v.etape)}</span>
          </button>
        {/each}
      </div>
      {#if recentes.length > 5}<button type="button" class="lien gris" onclick={() => (tout = !tout)}>{tout ? 'Réduire' : `Tout voir (${recentes.length})`}</button>{/if}
    </div>
  {:else}
    <p class="vide">Ta première graine apparaîtra ici.</p>
  {/if}
</Coque>

<Volet ouvert={!!choisie} onfermer={() => (edite = null)} label="Corriger la conversation">
  {#if choisie}
    <div class="signet wg volet">
      <h2>{dateLongue(choisie.v.jour)}</h2>
      <div class="puces" role="group" aria-label="Étape">
        {#each ETAPES as e (e.cle)}<button type="button" class="puce" aria-pressed={choisie.v.etape === e.cle} onclick={() => changerEtape(choisie.id, e.cle)}>{e.nom}</button>{/each}
      </div>
      <button type="button" class="lien gris" onclick={() => { retirerSemence(choisie.id); edite = null; }}>Retirer cette conversation (et sa ligne au rapport)</button>
    </div>
  {/if}
</Volet>

<style>
  .graine { fill: none; stroke: var(--gris); stroke-width: 1.6; }
  .conversation { fill: var(--encre); }
  .decision { fill: none; stroke: var(--encre); stroke-width: 2; }
  .ici { fill: var(--rouge); }
  dl { display: grid; grid-template-columns: repeat(3, 1fr); margin: 14px 0 22px; text-align: center; }
  dl div { display: grid; justify-items: center; grid-template-areas: 's' 'n' 't'; gap: 4px; }
  .signe { grid-area: s; box-sizing: border-box; width: 14px; height: 14px; border-radius: 7px; }
  .graine-s { border: 1.6px solid var(--gris); }
  .pleine-s { background: var(--encre); }
  .decision-s { background: var(--encre); box-shadow: 0 0 0 2px var(--papier), 0 0 0 4px var(--encre); }
  dt { grid-area: t; font-size: 13px; color: var(--gris); }
  dd { grid-area: n; margin: 0; font-family: var(--serif); font-size: 36px; line-height: 1.1; }
  blockquote { margin: 0 0 6px; text-align: center; }
  .volet { background: none; display: flex; flex-direction: column; gap: 14px; }
</style>
