<script lang="ts">
  // La pile : le travail choisi au-dessus, son nom écrit dessus.
  import { aPlat, bloc, iso, type Teinte } from '../portails/iso.ts';
  import { court, type Travail } from '../portails/ouvrage.ts';

  let { travaux, onchoisir, onajouter }: { travaux: Travail[]; onchoisir: (id: string) => void; onajouter: () => void } = $props();
  const TEINTES: Teinte[] = ['fort', 'moyen', 'doux', 'doux'];
  const vus = $derived(travaux.slice(0, 4));
  /** Du bas vers le haut ; le premier de la liste est au sommet. */
  const dalles = $derived(vus.map((t, rang) => ({ t, rang, oy: 110 - (vus.length - 1 - rang) * 30, teinte: TEINTES[rang] })).reverse());
  const haut = $derived(vus.length ? 110 - (vus.length - 1) * 30 - 20 : 70);
  const label = $derived(vus.length
    ? `Ta pile de travaux (${travaux.length}) : « ${vus[0].nom} » est au-dessus`
    : 'Ta pile de travaux est vide');
  const appui = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };
</script>

<svg class="scene" viewBox="0 {haut - 6} 392 {312 - haut}" role="group" aria-label={label}>
  <ellipse class="sol" cx="196" cy="262" rx="180" ry="44" />
  {#each dalles as { t, rang, oy, teinte } (t.id)}
    {@const f = bloc(150, oy, 0, 0, 0, 196, 132, 20)}
    <g role="button" tabindex="0" aria-label="Choisir le travail {t.nom}" onclick={() => onchoisir(t.id)} onkeydown={(e) => appui(e, () => onchoisir(t.id))}>
      <path class="{teinte}-2" d={f.gauche} /><path class="{teinte}-3" d={f.droite} /><path class="{teinte}-1" d={f.dessus} />
      {#if rang === 0}
        <g transform={aPlat(iso(150, oy, 0, 0, 20))}>
          <text class="titre sur-fort" x="20" y="38" font-size="19">{court(t.nom, 18)}</text>
          <path class="trait rouge" d="M20 56H150" />
          <path class="trait" d="M20 80H172M20 102H128" />
        </g>
      {/if}
    </g>
  {/each}
  {#if !vus.length}
    {@const f = bloc(150, 90, 0, 0, 0, 196, 132, 20)}
    <g role="button" tabindex="0" aria-label="Poser un premier travail" onclick={onajouter} onkeydown={(e) => appui(e, onajouter)}>
      <path class="vide-forme zone" d={f.gauche} /><path class="vide-forme zone" d={f.droite} /><path class="vide-forme zone" d={f.dessus} />
      <text class="gris" x="179" y="157" text-anchor="middle" font-size="14">Rien sur la pile</text>
    </g>
  {/if}
  {#if travaux.length > 4}<text class="gris" x="384" y="292" text-anchor="end" font-size="12">+ {travaux.length - 4} dessous</text>{/if}
</svg>

<style>
  .scene .trait { fill: none; stroke: var(--moyen-2); stroke-width: 3; stroke-linecap: round; }
  .scene .trait.rouge { stroke: var(--rouge-1); stroke-width: 5; }
  .scene .zone { fill: transparent; }
</style>
