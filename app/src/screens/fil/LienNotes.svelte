<script lang="ts">
  import type { Regle } from '@core/recurrence.ts';
  import Icone from '../../ui/Icone.svelte';
  import { lienCourt, lienSur } from './tache.ts';

  /** Lien cliquable et notes d'une tâche (réglés dans « Modifier la tâche »). N'affiche rien s'il n'y en a pas. */
  let { regle }: { regle: Pick<Regle, 'lien' | 'notes'> } = $props();
  const lien = $derived(lienSur(regle.lien));
  const notes = $derived((regle.notes ?? '').trim());
</script>

{#if lien || notes}
  <div class="lien-notes">
    {#if lien}<a class="lien" href={lien} target="_blank" rel="noopener noreferrer"><Icone nom="chaine" taille={16} trait={2.2} /><span>{lienCourt(lien)}</span></a>{/if}
    {#if notes}<p class="notes">{notes}</p>{/if}
  </div>
{/if}

<style>
  .lien-notes { display: flex; flex-direction: column; gap: 8px; }
  .lien { display: inline-flex; align-items: center; gap: 8px; align-self: flex-start; min-height: 44px; max-width: 100%; padding: 0 14px; border-radius: 22px; background: var(--accent-fond, var(--surface-2)); color: var(--accent-encre, var(--texte)); font-size: 14px; font-weight: 600; text-decoration: none; }
  .lien span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .notes { margin: 0; font-size: 14px; line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--muted); }
</style>
