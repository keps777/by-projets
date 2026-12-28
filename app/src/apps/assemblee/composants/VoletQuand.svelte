<script lang="ts">
  // Jour, heure, lieu et rythme : la première fois, ou pour changer la prochaine rencontre (spec §43).
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { garderReglage, modifierRencontre, preparer } from '../depot.ts';
  import { RYTHMES, type Reglage, type Rencontre, type Rythme } from '../modele.ts';

  let { reglage, prochaine, onfermer }: { reglage: Reglage | null; prochaine: Rencontre | null; onfermer: () => void } = $props();

  const de = (() => ({ reglage, prochaine }))();
  const creation = !de.reglage;
  let nom = $state(de.reglage?.nom ?? '');
  let jour = $state(de.prochaine?.jour ?? aujourdhui());
  let heure = $state(de.prochaine?.heure || de.reglage?.heure || '19:00');
  let lieu = $state(de.prochaine?.lieu ?? de.reglage?.lieu ?? '');
  let semaines = $state<Rythme>(de.reglage?.semaines ?? 1);
  let suivantes = $state(true);

  function garder(e: SubmitEvent) {
    e.preventDefault();
    if (!jour) return;
    const lieuCourt = lieu.trim();
    if (creation || suivantes) garderReglage({ nom: nom.trim(), debut: jour, heure, lieu: lieuCourt, semaines });
    // « Seulement celle-ci » : sa date dans la série reste prise, on ne déplace qu'elle. Sinon la série repart de ce jour.
    if (prochaine && (prochaine.id || !(creation || suivantes))) {
      modifierRencontre(preparer(prochaine), { jour, heure, lieu: lieuCourt, ...(creation || suivantes ? { prevu: jour } : {}) });
    }
    onfermer();
  }
</script>

<Volet ouvert {onfermer} label={creation ? 'Première rencontre' : 'Jour, heure et lieu'}>
  <form class="forme" onsubmit={garder}>
    <h2>{creation ? 'Première rencontre' : 'Quand et où'}</h2>
    {#if creation}<label>Nom de l’assemblée (facultatif)<input class="champ" bind:value={nom} maxlength="40" /></label>{/if}
    <div class="deux">
      <label>Jour<input type="date" class="champ" bind:value={jour} min={creation ? aujourdhui() : undefined} required /></label>
      <label>Heure<input type="time" class="champ" bind:value={heure} /></label>
    </div>
    <label>Lieu (court)<input class="champ" bind:value={lieu} maxlength="40" placeholder="Chez moi" /></label>
    {#if !creation}
      <div class="puces" role="group" aria-label="Ce changement vaut pour">
        <button type="button" class="puce" aria-pressed={suivantes} onclick={() => (suivantes = true)}>Celle-ci et les suivantes</button>
        <button type="button" class="puce" aria-pressed={!suivantes} onclick={() => (suivantes = false)}>Seulement celle-ci</button>
      </div>
    {/if}
    {#if creation || suivantes}
      <div class="puces" role="group" aria-label="Rythme">
        {#each [1, 2, 4] as const as s (s)}<button type="button" class="puce" aria-pressed={semaines === s} onclick={() => (semaines = s)}>{RYTHMES[s]}</button>{/each}
      </div>
      {#if !creation}<label>Nom de l’assemblée (facultatif)<input class="champ" bind:value={nom} maxlength="40" /></label>{/if}
    {/if}
    <button type="submit" class="valider" disabled={!jour}>{creation ? 'Fixer la rencontre' : 'Enregistrer'}</button>
  </form>
</Volet>
