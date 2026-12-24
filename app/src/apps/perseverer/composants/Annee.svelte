<script lang="ts">
  // La carte de l'année (spec §35) : un pavé par semaine ; la semaine vécue ensemble se dresse.
  import type { Pave } from '../calendrier.ts';

  let { paves, annee, vecues, ecoulees }: { paves: Pave[]; annee: number; vecues: number; ecoulees: number } = $props();

  const colonnes = $derived(Math.ceil(paves.length / 4));
  const pas = $derived(386 / colonnes);
  const cote = $derived(pas - 5.5);
  const style = (p: Pave) => p.ici ? { h: p.vecue ? 14 : 8, haut: 'var(--rouge-1)', flanc: 'var(--rouge-3)' }
    : p.vecue ? { h: 10, haut: 'var(--fort-1)', flanc: 'var(--fort-3)' }
    : { h: p.passee ? 2 : 3, haut: p.passee ? 'var(--doux-3)' : 'var(--doux-2)', flanc: 'var(--ombre)' };
</script>

<svg class="scene" viewBox={`0 0 392 ${Math.round(pas * 5.4) + 4}`} role="img" aria-label={`Année ${annee} : ${vecues} semaine${vecues > 1 ? 's' : ''} vécue${vecues > 1 ? 's' : ''} ensemble sur ${ecoulees} écoulée${ecoulees > 1 ? 's' : ''}`}>
  {#each paves as p, i (p.lundi)}
    {@const x = 4 + (i % colonnes) * pas}
    {@const y = 15 + Math.floor(i / colonnes) * pas * 1.35}
    {@const s = style(p)}
    <rect {x} {y} width={cote} height={cote} rx="7" fill={s.flanc} />
    <rect {x} y={y - s.h} width={cote} height={cote} rx="7" fill={s.haut} stroke="var(--arete)" />
  {/each}
</svg>
