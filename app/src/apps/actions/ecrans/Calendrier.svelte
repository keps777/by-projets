<script lang="ts">
  import { moisDe, moisSuivant, premierDuMois, ajouterJours } from '@core/dates.ts';
  import type { Jour } from '@core/types.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Dessin from '../composants/Dessin.svelte';
  import LigneAction from '../composants/LigneAction.svelte';
  import VoletAction from '../composants/VoletAction.svelte';
  import { casesDuMois, jourLong, majuscule, moisLong, terminee, trier } from '../logique.ts';
  import { GENRES } from '../modele.ts';
  import { actions } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  let nouveau = $state(false);
  let choisi = $state<Jour | null>(null);
  const mois = $derived(/^\d{4}-\d{2}$/.test(routeur.params.get('mois') ?? '') ? routeur.params.get('mois')! : moisDe(aujourdhui()));
  const duMois = $derived(trier(actions().filter((a) => a.jour.startsWith(mois))));
  const montrees = $derived(choisi ? duMois.filter((a) => a.jour === choisi) : duMois);
  const aller = (m: string) => { choisi = null; routeur.definir('mois', m); };
</script>

<Coque titre="{duMois.length} action{duMois.length > 1 ? 's' : ''}" surtitre={moisLong(mois)} retour="/actions"
  action={{ label: 'Nouvelle action', onclick: () => (nouveau = true) }} onglets={onglets('jour')}>
  <div class="pile">
    <div class="rangee">
      <button type="button" class="rond" aria-label="Mois précédent" onclick={() => aller(moisDe(ajouterJours(premierDuMois(mois), -1)))}>‹</button>
      <span class="grandit centre">{moisLong(mois)}</span>
      <button type="button" class="rond" aria-label="Mois suivant" onclick={() => aller(moisSuivant(mois))}>›</button>
    </div>
    <div class="grille">
      {#each ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as l, i (i)}<span class="tete" aria-hidden="true">{l}</span>{/each}
      {#each casesDuMois(mois) as j, i (j ?? `v${i}`)}
        {#if j}
          {@const ici = duMois.filter((a) => a.jour === j)}
          <button type="button" class="case" class:aujourdhui={j === aujourdhui()} class:avenir={ici.some((a) => !terminee(a)) && j >= aujourdhui()}
            class:passe={ici.length > 0} aria-pressed={choisi === j} aria-label="{majuscule(jourLong(j))}{ici.length ? `, ${ici.length} action${ici.length > 1 ? 's' : ''}` : ''}"
            onclick={() => (choisi = choisi === j ? null : j)}>
            <span>{Number(j.slice(8))}</span>
            {#if ici.length}<Dessin nom={GENRES[ici[0].genre].icone} taille={18} />{/if}
          </button>
        {:else}<span></span>{/if}
      {/each}
    </div>
    {#if choisi}<p class="rubrique">{majuscule(jourLong(choisi))}</p>{/if}
    {#each montrees as a (a.id)}
      <LigneAction {a} />
    {:else}
      <p class="discret">{choisi ? 'Rien ce jour-là.' : 'Aucune action ce mois-ci.'}</p>
    {/each}
  </div>
</Coque>
<VoletAction ouvert={nouveau} onfermer={() => (nouveau = false)} jourInitial={choisi} />

<style>
  .centre { text-align: center; font-weight: 600; font-size: 14px; }
  .grille { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; }
  .tete { text-align: center; font-size: 12px; font-weight: 600; color: var(--gris); }
  .case { height: 64px; padding: 8px 0 6px; display: flex; flex-direction: column; align-items: center; gap: 7px; border: 1px solid var(--trait); border-radius: 12px; background: none; color: var(--gris); font-size: 14px; font-weight: 500; }
  .passe { background: var(--cadre); color: var(--encre); border-color: var(--cadre); font-weight: 700; }
  .avenir { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .aujourdhui { border: 2px solid var(--rouge); color: var(--encre); font-weight: 700; }
  .avenir.aujourdhui { color: var(--papier); }
  .case[aria-pressed='true'] { outline: 2px solid var(--encre); outline-offset: 2px; }
</style>
