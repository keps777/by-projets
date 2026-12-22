<script lang="ts">
  // Le psaume à voix haute : une ligne à la fois, on touche l'écran pour la suivante.
  import '../../commun/signet.css';
  import { routeur } from '../../../routeur.svelte.ts';
  import { lignesDu } from '../magasin.svelte.ts';
  import { refrain } from '../psaume.ts';

  let { jour }: { jour: string } = $props();
  const lignes = $derived(lignesDu(jour));
  let i = $state(0);
  const sortir = () => routeur.retour('/priere/psaume');
  function suivante() { if (i + 1 >= lignes.length) sortir(); else i += 1; }
</script>

<div class="signet voix">
  <button type="button" class="fermer" aria-label="Fermer" onclick={sortir}>×</button>
  <button type="button" class="plein" onclick={suivante}>
    <span class="rang">{Math.min(i + 1, lignes.length)} sur {lignes.length}</span>
    <span class="milieu"><span class="ligne">{lignes[i]?.texte ?? ''},</span><em>{refrain}</em></span>
    <span class="rang">Lis à voix haute, puis touche l’écran</span>
  </button>
</div>

<style>
  .voix { height: 100dvh; position: relative; }
  .fermer { position: absolute; top: calc(var(--haut-sûr) + 8px); right: 12px; width: 44px; height: 44px; background: none; border: 0; font-size: 28px; color: var(--gris); z-index: 1; }
  .plein { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; background: none; border: 0; text-align: center; padding: calc(var(--haut-sûr) + 24px) 28px calc(var(--bas-sûr) + 24px); }
  .plein:active { transform: none; }
  .rang { font-size: 14px; color: var(--gris); }
  .milieu { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; justify-content: safe center; gap: 28px; font-family: var(--serif); }
  .ligne { font-size: 38px; line-height: 1.25; overflow-wrap: anywhere; }
  em { font-size: 28px; line-height: 1.3; color: var(--gris); }
</style>
