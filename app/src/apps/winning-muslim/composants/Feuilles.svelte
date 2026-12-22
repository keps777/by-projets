<script lang="ts">
  // Les feuilles qui montent du bas : ami, rencontre, note, projet.
  import Volet from '../../../ui/Volet.svelte';
  import { ecran } from '../etat.svelte.ts';
  import FicheAmi from './FicheAmi.svelte';
  import FicheNote from './FicheNote.svelte';
  import FicheProjet from './FicheProjet.svelte';

  const f = $derived(ecran.feuille);
  const fermer = () => { ecran.feuille = null; };
  const label = $derived(!f ? '' : f.type === 'ami' ? (f.ami ? 'Modifier cet ami' : 'Un ami') : f.type === 'rencontre' ? 'Noter la rencontre' : f.type === 'note' ? (f.note ? 'Modifier la note' : 'Écrire une note') : f.projet ? 'Modifier le projet' : 'Nouveau projet');
</script>

<div class="signet hors">
  <Volet ouvert={!!f} onfermer={fermer} {label}>
    <h2 class="titre">{label}</h2>
    {#if f?.type === 'ami'}
      <FicheAmi ami={f.ami} {fermer} />
    {:else if f?.type === 'projet'}
      <FicheProjet projet={f.projet} {fermer} />
    {:else if f?.type === 'rencontre'}
      <FicheNote rencontre amiId={f.amiId} question={f.question} {fermer} />
    {:else if f?.type === 'note'}
      <FicheNote note={f.note} {fermer} />
    {/if}
  </Volet>
</div>

<style>
  .hors { position: absolute; width: 0; height: 0; }
  .titre { margin: 0; font-size: 26px; flex: none; }
  .hors :global(label) { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--gris); flex: none; }
  .hors :global(form) { display: flex; flex-direction: column; gap: 14px; }
  .hors :global(.noir) { min-height: 54px; border-radius: 16px; border: 0; background: var(--encre); color: var(--papier); font-size: 16px; font-weight: 600; cursor: pointer; }
  .hors :global(.noir:disabled) { opacity: 0.35; cursor: default; }
  .hors :global(.puces) { display: flex; flex-wrap: wrap; gap: 8px; }
</style>
