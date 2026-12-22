<script lang="ts">
  import Volet from '../../../ui/Volet.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Oter from './Oter.svelte';
  import { PAS, type Donnees, type Rencontre } from '../modele.ts';
  import { rangLecon } from '../logique.ts';
  import { garderRencontre, nouveau, oterRencontre, terminerRencontre } from '../depot.svelte.ts';
  import { seance } from '../seance.svelte.ts';

  // Prévoir, modifier ou confirmer une rencontre.
  let { ouvert, rencontre = null, disciple = null, lecon = null, donnees, auj, onfermer }: {
    ouvert: boolean; rencontre?: Rencontre | null; disciple?: string | null; lecon?: string | null; donnees: Donnees; auj: string; onfermer: () => void;
  } = $props();

  let qui = $state(''), jour = $state(''), heure = $state(''), lieu = $state(''), quoi = $state(''), minutes = $state<number | null>(45);
  let etait = false;
  $effect(() => {
    if (ouvert && !etait) {
      qui = rencontre?.disciple ?? disciple ?? donnees.disciples[0]?.id ?? '';
      jour = rencontre?.jour ?? auj; heure = rencontre?.heure ?? ''; lieu = rencontre?.lieu ?? '';
      quoi = lecon ?? rencontre?.lecon ?? '';
      minutes = rencontre?.faite ? Math.round(rencontre.secondes / 60) : (donnees.lecons.find((l) => l.id === quoi)?.minutes ?? 45);
    }
    etait = ouvert;
  });
  const lecons = $derived([...donnees.lecons].sort((a, b) => a.pas - b.pas));
  const passee = $derived(!!jour && jour <= auj);
  const fiche = (): Rencontre => ({
    id: rencontre?.id ?? nouveau(), disciple: qui, jour: jour || auj, heure, lieu: lieu.trim(), lecon: quoi || null,
    faite: rencontre?.faite ?? false, secondes: rencontre?.secondes ?? 0
  });

  function garder(e: SubmitEvent): void {
    e.preventDefault();
    if (!qui) return;
    garderRencontre(fiche());
    onfermer();
  }
  function confirmer(): void {
    const r = fiche();
    const note = terminerRencontre(r, Math.max(0, Number(minutes) || 0) * 60, r.jour);
    if (seance.courante?.rencontre === r.id) seance.fermer();
    dire(note ? 'Rencontre notée au point DISCIPLES' : 'Rencontre notée (aucun point DISCIPLES au rapport)');
    onfermer();
  }
</script>

<Volet {ouvert} {onfermer} label={rencontre ? 'La rencontre prévue' : 'Prévoir une rencontre'}>
  <form class="forme" onsubmit={garder}>
    <h2>{rencontre ? (rencontre.faite ? 'Rencontre faite' : 'Rencontre') : 'Prévoir une rencontre'}</h2>
    <label>Avec
      <select class="champ" bind:value={qui}>
        {#each donnees.disciples as d (d.id)}<option value={d.id}>{d.prenom}</option>{/each}
      </select>
    </label>
    <div class="deux">
      <label>Jour<input type="date" class="champ" bind:value={jour} /></label>
      <label>Heure<input type="time" class="champ" bind:value={heure} /></label>
    </div>
    <label>Lieu<input class="champ" bind:value={lieu} autocomplete="off" /></label>
    <label>Leçon
      <select class="champ" bind:value={quoi}>
        <option value="">Sans leçon</option>
        {#each lecons as l (l.id)}<option value={l.id}>{PAS[l.pas]} {rangLecon(donnees.lecons, l)} · {l.titre}</option>{/each}
      </select>
    </label>
    <button type="submit" class="valider" disabled={!qui}>{rencontre ? 'Enregistrer' : 'Prévoir'}</button>
    {#if passee && !rencontre?.faite}
      <div class="deux">
        <label>Durée (min)<input type="number" min="0" inputmode="numeric" class="champ" bind:value={minutes} /></label>
        <button type="button" class="puce" onclick={confirmer} disabled={!qui}>Elle a eu lieu</button>
      </div>
    {/if}
    {#if rencontre}<Oter label="Supprimer la rencontre" onoter={() => { if (seance.courante?.rencontre === rencontre!.id) seance.fermer(); oterRencontre(rencontre!.id); onfermer(); }} />{/if}
  </form>
</Volet>
