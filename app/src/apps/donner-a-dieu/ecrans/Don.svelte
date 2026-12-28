<script lang="ts">
  // Un don : le corriger ou le supprimer. Le montant reste masqué ; un champ vide ne le change pas.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Supprimer from '../../finances/composants/Supprimer.svelte';
  import { libelleSur, lireMontant, REFUS_NUMERO } from '../../finances/logique/argent.ts';
  import { dateLongue } from '../../finances/logique/dates.ts';
  import type { TypeDon } from '../../finances/logique/types.ts';
  import Voir from '../composants/Voir.svelte';
  import { corriger, supprimerGeste } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { montantVu, NOMS } from '../logique.ts';
  import { BASE } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const TYPES: TypeDon[] = ['dime', 'offrande', 'autre'];
  const don = $derived(vue.dons.find((d) => d.id === id));
  /** Lié à une paie ou à un revenu : son genre ne change pas. */
  const lie = $derived(!!don?.paie || !!don?.revenu);

  // svelte-ignore state_referenced_locally
  const depart = vue.dons.find((d) => d.id === id);
  // svelte-ignore state_referenced_locally
  const note = vue.notes[id] ?? {};
  let voir = $state(false);
  let montant = $state('');
  let jour = $state(depart?.jour ?? '');
  let pourQuoi = $state(depart?.libelle ?? '');
  let type = $state<TypeDon>(depart?.type ?? 'offrande');
  let lien = $state(note.engagement ?? '');
  let priere = $state(note.priere ?? '');
  let temoignage = $state(note.temoignage ?? '');

  const cents = $derived(montant.trim() ? lireMontant(montant) : don?.cents ?? 0);
  const refuse = $derived(!libelleSur(pourQuoi));
  const pret = $derived(!!don && !!cents && !!jour && jour <= vue.jour && !refuse);

  function enregistrer() {
    if (!pret || !don) return;
    corriger({ ...$state.snapshot(don), type: lie ? don.type : type, cents: cents!, jour, libelle: pourQuoi.trim() }, { engagement: lie ? note.engagement : lien || undefined, priere, temoignage });
    dire('Enregistré.');
    routeur.retour(BASE);
  }
  function supprimer() {
    routeur.retour(BASE);
    supprimerGeste(id);
    dire('Don supprimé.');
  }
</script>

<Coque relief titre="Ce don." surtitre={don ? NOMS[don.type] : 'Don'} retour={BASE} action={don ? { label: 'Enregistrer', onclick: enregistrer, desactive: !pret } : null}>
  {#if !don}
    <p class="discret">Ce don n’existe plus.</p>
  {:else}
    <Voir bind:voir />
    <section class="epaisse inverse">
      <p class="total">{montantVu(don.cents, voir)}</p>
      <p class="discret">{dateLongue(don.jour)} {don.jour.slice(0, 4)}{don.paie ? ` · paie du ${dateLongue(don.paie)}` : don.revenu ? ' · dîme sur un autre revenu' : ''}</p>
    </section>

    <label class="bloc"><span class="rubrique">Nouveau montant (vide : inchangé)</span>
      <input class="champ" type="text" inputmode="decimal" autocomplete="off" placeholder="•••• $" bind:value={montant} />
    </label>
    {#if !lie}
      <div class="choix" role="group" aria-label="Ce que c’est">
        {#each TYPES as t (t)}<button type="button" class="puce" aria-pressed={type === t} onclick={() => (type = t)}>{NOMS[t]}</button>{/each}
      </div>
      {#if vue.engagements.length}
        <p class="rubrique">Pour un engagement</p>
        <div class="choix" role="group" aria-label="Pour un engagement">
          <button type="button" class="puce" aria-pressed={!lien} onclick={() => (lien = '')}>Aucun</button>
          {#each vue.engagements as e (e.id)}<button type="button" class="puce" aria-pressed={lien === e.id} onclick={() => (lien = e.id)}>{e.titre}</button>{/each}
        </div>
      {/if}
    {/if}
    <label class="bloc"><span class="rubrique">Jour du don</span><input class="champ" type="date" max={vue.jour} bind:value={jour} /></label>
    <label class="bloc"><span class="rubrique">Pour quoi, à qui ?</span><input class="champ" bind:value={pourQuoi} maxlength="60" /></label>
    {#if refuse}<p class="alerte" role="alert">{REFUS_NUMERO}</p>{/if}
    <label class="bloc"><span class="rubrique">Ma prière avec ce don</span><textarea class="champ" rows="3" bind:value={priere}></textarea></label>
    <label class="bloc"><span class="rubrique">Témoignage</span><textarea class="champ" rows="3" bind:value={temoignage}></textarea></label>
    <Supprimer libelle="Supprimer ce don" onconfirme={supprimer} />
  {/if}
</Coque>
