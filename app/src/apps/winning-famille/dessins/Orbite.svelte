<script lang="ts">
  // Autour du proche : ce que j'ai déjà fait, compté.
  import Icone from '../composants/Icone.svelte';
  import { initiale } from '../logique.ts';
  import { gesteDe, type Genre, type Geste } from '../modele.ts';

  let { nom, gestes, ontouche }: { nom: string; gestes: Geste[]; ontouche: (g: Genre) => void } = $props();
  const fois = (g: Genre) => gestes.filter((x) => x.genre === g).length;
  // Café, repas, appel, et un quatrième : le genre le plus fait parmi les autres.
  const autre = $derived((['activite', 'visite', 'message', 'service'] as Genre[]).reduce((a, b) => (fois(b) > fois(a) ? b : a)));
  const tour = $derived<[Genre, number, number][]>([['cafe', 14, 18], [autre, 86, 18], ['repas', 14, 72], ['appel', 86, 72]]);
</script>

<div class="orbite">
  <svg viewBox="0 0 392 290" aria-hidden="true">
    <path class="rayon" d="M55 52L196 135L337 52M55 209L196 135L337 209" />
    <circle class="cercle" cx="196" cy="135" r="64" /><circle class="cercle loin" cx="196" cy="135" r="86" /><circle class="cercle" cx="196" cy="135" r="108" />
    <circle class="centre" cx="196" cy="135" r="54" />
    <text x="196" y="153">{initiale(nom)}</text>
  </svg>
  {#each tour as [g, x, y] (g)}
    <button type="button" style:left="{x}%" style:top="{y}%" aria-label="Noter : {gesteDe(g).nom}, {fois(g)} fois" onclick={() => ontouche(g)}>
      <i class:fait={fois(g)}><Icone nom={gesteDe(g).icone} taille={26} /></i>
      <b>{gesteDe(g).nom}</b><small>{fois(g)} fois</small>
    </button>
  {/each}
</div>

<style>
  .orbite { position: relative; }
  svg { display: block; width: 100%; height: auto; }
  .rayon, .cercle { fill: none; stroke: var(--trait); stroke-width: 1; }
  .rayon { stroke: var(--gris); opacity: 0.6; }
  .loin { stroke-dasharray: 1 6; stroke: var(--gris); }
  .centre { fill: var(--encre); }
  text { font-family: var(--serif); font-size: 52px; fill: var(--papier); text-anchor: middle; }
  button { position: absolute; transform: translate(-50%, -29px); width: 84px; display: flex; flex-direction: column; align-items: center; background: none; border: 0; padding: 0; }
  i { width: 58px; height: 58px; border-radius: 29px; border: 1px solid var(--gris); background: var(--papier); display: flex; align-items: center; justify-content: center; margin-bottom: 5px; box-sizing: border-box; }
  i.fait { border: 1.500px solid var(--encre); }
  b { font-size: 12px; }
  small { font-size: 12px; color: var(--gris); }
</style>
