<script lang="ts">
  // La table : « Toi » au centre, chacun sur son cercle, en rouge celui qui attend.
  import { court } from '../portails/ouvrage.ts';
  import { placer, type Proche } from '../portails/proches.ts';

  let { proches, rouge, choisi, onchoisir, onajouter }: { proches: Proche[]; rouge: Proche | null; choisi: string | null; onchoisir: (id: string) => void; onajouter: () => void } = $props();
  const plan = $derived(placer(proches));
  const libres: [number, number][] = [[122, 165], [270, 170], [196, 104]];
  const anneaux: [number, number, string][] = [[192, 126, 'doux-3'], [136, 89, 'doux-2'], [78, 51, 'doux-1']];
  const teintes = { 1: 'fort', 2: 'moyen', 3: 'doux' } as const;
  const label = $derived(proches.length
    ? `Tes proches autour de toi : les plus proches au centre${rouge ? `, en rouge ${rouge.prenom}, qui attend le plus` : ''}`
    : 'La table autour de toi, encore vide');
  const touche = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };
</script>

<svg class="scene" viewBox="0 0 392 310" role="group" aria-label={label}>
  {#each anneaux as [rx, ry, teinte] (rx)}
    <ellipse class="ombre" cx="196" cy="169" {rx} {ry} />
    <ellipse class={teinte} cx="196" cy="160" {rx} {ry} />
  {/each}
  <text class="titre" x="196" y="168" text-anchor="middle" font-size="24">Toi</text>

  {#each plan.places as { proche, x, y } (proche.id)}
    {@const t = proche.id === rouge?.id ? 'rouge' : teintes[proche.cercle]}
    <g role="button" tabindex="0" aria-label="Choisir {proche.prenom}" aria-pressed={proche.id === choisi} onclick={() => onchoisir(proche.id)} onkeydown={(e) => touche(e, () => onchoisir(proche.id))}>
      <ellipse class="ombre" cx={x + 4} cy={y + 17} rx="23" ry="13" />
      <path class="{t}-2" d="M{x - 23} {y}v12a23 13 0 0 0 46 0v-12z" />
      <ellipse class="{t}-1" cx={x} cy={y} rx="23" ry="13" />
      {#if proche.id === choisi}<ellipse class="repere" cx={x} cy={y} rx="28" ry="17" />{/if}
      <text class="titre" class:sur-fort={t === 'fort'} class:sur-rouge={t === 'rouge'} x={x} y={y + 6} text-anchor="middle" font-size="18">{proche.prenom.charAt(0).toUpperCase()}</text>
      <text x={x} y={y + 41} text-anchor="middle" font-size="12" class:gris={proche.cercle === 3}>{court(proche.prenom, 10)}</text>
    </g>
  {/each}

  {#if !proches.length}
    {#each libres as [x, y], i (i)}
      <g role="button" tabindex="0" aria-label="Asseoir quelqu’un à la table" onclick={onajouter} onkeydown={(e) => touche(e, onajouter)}>
        <ellipse class="vide-forme" cx={x} cy={y} rx="23" ry="13" />
        <text class="gris" x={x} y={y + 5} text-anchor="middle" font-size="16">+</text>
      </g>
    {/each}
  {/if}
  {#if plan.autres}<text class="gris" x="384" y="304" text-anchor="end" font-size="12">+ {plan.autres} autres</text>{/if}
</svg>

<style>
  .scene .repere { fill: none; stroke: var(--encre); stroke-width: 1.5; }
</style>
