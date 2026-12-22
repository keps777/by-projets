<script lang="ts">
  // L'état d'un point d'un coup d'œil, à l'encre seule : rond plein (tenu), à moitié (commencé), vide (rien).
  import { LIBELLE_ETAT, type EtatPoint } from './logique.ts';
  let { etat }: { etat: EtatPoint } = $props();
</script>

<span class="marque {etat}" role="img" aria-label={LIBELLE_ETAT[etat]}>
  {#if etat === 'tenu'}<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5" /></svg>{/if}
</span>

<style>
  .marque { flex: none; width: 22px; height: 22px; border-radius: 11px; border: 1.5px solid var(--encre); display: inline-flex; align-items: center; justify-content: center; }
  .tenu { background: var(--encre); color: var(--papier); }
  .commence { background: linear-gradient(to top, var(--encre) 50%, transparent 50%); }
  .rien { border-color: var(--gris); }
  .libre { border-style: dashed; border-color: var(--gris); }
</style>
