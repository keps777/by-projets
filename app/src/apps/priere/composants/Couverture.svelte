<script lang="ts">
  // La couverture d'un cahier, en relief, comme dans la bibliothèque de Luther Life.
  let { titre, couleur, petite = false }: { titre: string; couleur: string; petite?: boolean } = $props();
</script>

<span class="couv" class:petite style:--c={couleur}><span class="reliure"></span><span class="t">{titre}</span><span class="filet"></span></span>

<style>
  .couv { position: relative; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 12px; width: 100%; aspect-ratio: 2 / 3; box-sizing: border-box; padding: 16px 14px 16px 22px; border-radius: 4px 10px 10px 4px; overflow: hidden; color: #fff; text-align: center;
    background: linear-gradient(145deg, color-mix(in srgb, var(--c) 88%, #fff) 0%, var(--c) 38%, color-mix(in srgb, var(--c) 62%, #000) 100%); box-shadow: 0 16px 26px -10px rgba(0, 0, 0, 0.6), 0 3px 6px rgba(0, 0, 0, 0.3); }
  .couv::before { content: ''; position: absolute; inset: 9px 9px 9px 19px; border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 3px; }
  .reliure { position: absolute; left: 0; top: 0; bottom: 0; width: 11px; background: linear-gradient(90deg, rgba(0, 0, 0, 0.35), rgba(255, 255, 255, 0.14) 55%, rgba(0, 0, 0, 0.18)); }
  .t { font-family: var(--serif); font-size: 19px; line-height: 1.14; font-weight: 600; overflow-wrap: break-word; }
  .filet { width: 34px; height: 2px; background: rgba(255, 255, 255, 0.7); }
  .petite { gap: 8px; padding: 10px 8px 10px 16px; }
  .petite .t { font-size: 14px; }
</style>
