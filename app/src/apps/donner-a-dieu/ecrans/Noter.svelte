<script lang="ts">
  // « Noter. » : le montant, ce que c'est, et c'est fait. La prière et le témoignage sont repliés.
  import { ajouterJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { libelleSur, lireMontant, REFUS_NUMERO } from '../../finances/logique/argent.ts';
  import { noter } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { NOMS } from '../logique.ts';
  import { BASE } from '../onglets.ts';
  import type { TypeDon } from '../../finances/logique/types.ts';

  let { engagement = '' }: { engagement?: string } = $props();
  const TYPES: TypeDon[] = ['dime', 'offrande', 'autre'];

  let montant = $state('');
  let pourQuoi = $state('');
  let choisi = $state<TypeDon | null>(null);
  let pourPaie = $state(true);
  // svelte-ignore state_referenced_locally
  let lien = $state(engagement);
  let quand = $state<'aujourdhui' | 'hier' | 'autre'>('aujourdhui');
  let autreJour = $state('');
  let priere = $state('');
  let temoignage = $state('');

  const attend = (t: TypeDon) => vue.dus.some((d) => d.type === t && d.reste > 0);
  // Sans choix : la dîme si elle attend, sinon une offrande ; un don pour un engagement est une offrande.
  const type = $derived(choisi ?? (!lien && attend('dime') ? 'dime' : 'offrande'));
  const cents = $derived(lireMontant(montant) ?? 0);
  const jour = $derived(quand === 'aujourdhui' ? vue.jour : quand === 'hier' ? ajouterJours(vue.jour, -1) : autreJour);
  const refuse = $derived(!libelleSur(pourQuoi));
  const pret = $derived(cents > 0 && !!jour && jour <= vue.jour && !refuse);

  function enregistrer() {
    if (!pret) return;
    noter({ type, cents, jour, libelle: pourQuoi.trim(), pourPaie }, { engagement: lien || undefined, priere, temoignage }, vue.jour);
    dire('Don noté.');
    routeur.retour(BASE);
  }
</script>

<Coque relief titre="Noter." surtitre="Un don" retour={BASE} action={{ label: 'Noter ce don', onclick: enregistrer, desactive: !pret }}>
  <form onsubmit={(e) => { e.preventDefault(); enregistrer(); }}>
    <label class="bloc"><span class="rubrique">Montant donné</span>
      <input class="champ montant" type="text" inputmode="decimal" autocomplete="off" placeholder="0 $" bind:value={montant} />
    </label>

    <div class="choix" role="group" aria-label="Ce que c’est">
      {#each TYPES as t (t)}<button type="button" class="puce" aria-pressed={type === t} onclick={() => (choisi = t)}>{NOMS[t]}</button>{/each}
    </div>
    {#if !lien && attend(type)}
      <label class="case"><input type="checkbox" bind:checked={pourPaie} /> <span>Compter pour ma paie<small>Acquitte {type === 'dime' ? 'la dîme qui attend' : 'l’offrande qui attend'}, aussi dans Finances.</small></span></label>
    {/if}

    {#if vue.tries.enCours.length}
      <p class="rubrique">Pour un engagement</p>
      <div class="choix" role="group" aria-label="Pour un engagement">
        <button type="button" class="puce" aria-pressed={!lien} onclick={() => (lien = '')}>Aucun</button>
        {#each vue.tries.enCours as e (e.id)}<button type="button" class="puce" aria-pressed={lien === e.id} onclick={() => (lien = e.id)}>{e.titre}</button>{/each}
      </div>
    {/if}

    <div class="choix" role="group" aria-label="Quand">
      <button type="button" class="puce" aria-pressed={quand === 'aujourdhui'} onclick={() => (quand = 'aujourdhui')}>Aujourd’hui</button>
      <button type="button" class="puce" aria-pressed={quand === 'hier'} onclick={() => (quand = 'hier')}>Hier</button>
      <button type="button" class="puce" aria-pressed={quand === 'autre'} onclick={() => (quand = 'autre')}>Autre jour</button>
    </div>
    {#if quand === 'autre'}<label class="bloc"><span class="rubrique">Jour du don</span><input class="champ" type="date" max={vue.jour} bind:value={autreJour} /></label>{/if}

    <label class="bloc"><span class="rubrique">Pour quoi, à qui ? (facultatif)</span><input class="champ" bind:value={pourQuoi} maxlength="60" /></label>
    {#if refuse}<p class="alerte" role="alert">{REFUS_NUMERO}</p>{/if}

    <details>
      <summary>Ajouter une prière ou un témoignage</summary>
      <label class="bloc"><span class="rubrique">Ma prière avec ce don</span><textarea class="champ" rows="3" bind:value={priere}></textarea></label>
      <label class="bloc"><span class="rubrique">Témoignage</span><textarea class="champ" rows="3" bind:value={temoignage}></textarea></label>
    </details>
  </form>
</Coque>
