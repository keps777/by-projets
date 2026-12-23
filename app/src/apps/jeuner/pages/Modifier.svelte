<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import AvecQui from '../composants/AvecQui.svelte';
  import ChoixForme from '../composants/ChoixForme.svelte';
  import { dejaPris, modifierProjet, projet } from '../depot.ts';
  import { aVenir, refus } from '../logique.ts';
  import { estNourriture, type Forme } from '../modele.ts';

  let { id }: { id: string } = $props();

  // Valeurs de départ, prises une seule fois.
  const initial = (() => projet(id))();
  let intention = $state(initial?.intention ?? '');
  let forme = $state<Forme>(initial?.forme ?? 'repas');
  let quoi = $state(initial?.quoi ?? '');
  let accompagne = $state(!!initial?.avec);
  let avec = $state(initial?.avec ?? '');

  const m = $derived(maintenantLocal());
  // Passer d'« autre chose » à la nourriture : les jours à venir doivent tenir dans les bornes.
  const non = $derived.by(() => {
    if (!initial || estNourriture(initial.forme) || !estNourriture(forme)) return null;
    const jours = aVenir(initial, m.jour, m.minutes);
    return refus(dejaPris(jours.map((j) => j.id)), jours.map((j) => j.jour), m.jour, forme, 0);
  });
  const pret = $derived(!!initial && !!intention.trim() && (forme !== 'autre' || !!quoi.trim()) && !non);

  function enregistrer() {
    modifierProjet(id, { intention: intention.trim(), forme, quoi: forme === 'autre' ? quoi.trim() : '', avec: accompagne ? avec.trim() : '' });
    routeur.retour(`/jeuner/projet/${id}`);
  }
</script>

<Coque titre={initial ? 'Modifier ce jeûne' : 'Jeûne introuvable'} retour={initial ? `/jeuner/projet/${id}` : '/jeuner/projets'}
  action={initial ? { label: 'Enregistrer', onclick: enregistrer, desactive: !pret } : null}>
  {#if initial}
    <input class="champ intention" aria-label="Ton intention" maxlength="80" bind:value={intention} />
    <ChoixForme bind:forme bind:quoi />
    {#if forme !== initial.forme}<p class="discret">Le changement vaut pour les jours à venir.</p>{/if}
    {#if non}<p class="refus" role="alert">{non}</p>{/if}
    <AvecQui bind:avec bind:accompagne />
  {/if}
</Coque>

<style>
  .intention { margin-bottom: 16px; }
</style>
