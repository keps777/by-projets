<script lang="ts">
  // À voix haute : une ligne par écran ; on touche pour continuer, la dernière referme.
  import { OUVERTURE, REFRAIN } from '../contenu.ts';
  import type { Ligne } from '../modele.ts';
  let { lignes, fermer }: { lignes: Ligne[]; fermer: () => void } = $props();
  let rang = $state(0);
  const toutes = $derived([OUVERTURE, ...lignes.map((l) => l.texte)]);
</script>

<button type="button" class="voix" onclick={() => { if (rang + 1 >= toutes.length) fermer(); else rang += 1; }}>
  <span class="petit">{rang + 1} sur {toutes.length}</span>
  <span class="ligne">{toutes[rang]}</span>
  <span class="refrain">{REFRAIN}</span>
  <span class="suite">Touche pour continuer</span>
</button>

<style>
  .voix { position: fixed; inset: 0; z-index: 40; max-width: 480px; margin: 0 auto; border: 0; background: var(--papier); color: var(--encre); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 60px 34px; text-align: center; }
  .voix:active { transform: none; }
  .petit { font-size: 13px; color: var(--gris); }
  .ligne { margin-top: 40px; font-family: var(--serif); font-size: 38px; line-height: 1.22; overflow-wrap: anywhere; }
  .refrain { margin-top: 30px; font-family: var(--serif); font-style: italic; font-size: 26px; line-height: 1.3; color: var(--gris); }
  .suite { margin-top: 60px; font-size: 13px; color: var(--moyen); }
</style>
