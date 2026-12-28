<script lang="ts">
  // Des points à prier : toucher la puce (ou la ligne) dit « j'ai prié ».
  let { points, basculer }: { points: { id: string; texte: string; qui?: string; fait: boolean }[]; basculer: (id: string) => void } = $props();
</script>

<ol>
  {#each points as p, i (p.id)}
    <li>
      <button type="button" aria-pressed={p.fait} onclick={() => basculer(p.id)}>
        <span class="puce-point" aria-hidden="true">{p.fait ? '✓' : i + 1}</span>
        <span class="texte">{#if p.qui}<small>{p.qui}</small>{/if}{p.texte}</span>
      </button>
    </li>
  {/each}
</ol>

<style>
  ol { list-style: none; margin: 0; padding: 0; flex: none; }
  li + li { border-top: 1px solid var(--trait); }
  button { width: 100%; min-height: 56px; display: flex; align-items: center; gap: 14px; padding: 9px 0; background: none; border: 0; text-align: left; color: var(--encre); }
  .puce-point { width: 34px; height: 34px; flex: none; border-radius: 17px; box-sizing: border-box; border: 1.5px solid var(--encre); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; }
  .texte { min-width: 0; font-family: var(--serif); font-size: 19px; line-height: 1.3; white-space: pre-line; overflow-wrap: anywhere; }
  small { display: block; font-family: var(--sans); font-size: 12px; color: var(--gris); }
  [aria-pressed='true'] .puce-point { background: var(--encre); color: var(--papier); font-size: 17px; }
  [aria-pressed='true'] .texte { color: var(--gris); }
</style>
