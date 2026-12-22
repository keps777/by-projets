<script lang="ts">
  // Petit signet : la marque d'un jour (parti, pas parti, avant le début, aujourd'hui).
  let { w = 13, h = 28, etat, repere = false, texte = '', taille = 15 }: {
    w?: number; h?: number; etat: 'envoye' | 'manque' | 'avant'; /** Le seul rouge : « tu es ici ». */ repere?: boolean; texte?: string; taille?: number;
  } = $props();
  const creux = $derived(Math.round(w * 0.36));
</script>

<svg class="{etat}" class:repere width={w} height={h} viewBox="0 0 {w} {h}" aria-hidden="true">
  <path d="M1 1H{w - 1}V{h - 1.5}L{w / 2} {h - 1.5 - creux}L1 {h - 1.5}Z" />
  {#if texte}<text x={w / 2} y={h * 0.5} text-anchor="middle" font-size={taille}>{texte}</text>{/if}
</svg>

<style>
  svg { display: block; flex: none; }
  path { fill: none; stroke: var(--gris); stroke-width: 1.5; }
  text { font-family: var(--serif); fill: var(--encre); }
  .envoye path { fill: var(--encre); stroke: var(--encre); }
  .envoye text { fill: var(--papier); }
  .manque path { stroke-dasharray: 3 3; }
  .avant path { stroke: var(--trait); }
  .avant text { fill: var(--gris); }
  .repere path { stroke: var(--rouge); stroke-width: 2; stroke-dasharray: none; }
  .repere.envoye path { fill: var(--encre); }
</style>
