<script lang="ts">
  // L'année en 52 rayons ; un point par exaucement autour.
  import type { Semaine } from '../cahier.ts';
  let { semaines, courante, exauces, vue, nombre, unite }: {
    semaines: Semaine[]; courante: number; /** Les semaines des exaucements. */ exauces: number[]; vue: 'exaucees' | 'jours'; nombre: number; unite: string;
  } = $props();

  const point = (k: number, r: number): [string, string] => { const a = (k * 2 * Math.PI) / 52 - Math.PI / 2; return [(196 + r * Math.cos(a)).toFixed(1), (180 + r * Math.sin(a)).toFixed(1)]; };
  // Un rayon s'allonge avec les jours priés (et le temps) de sa semaine.
  const long = (s: Semaine) => (s.jours ? Math.min(62, 14 + s.jours * 6 + Math.sqrt(s.secondes / 60) * 2) : 5);
  // Plusieurs exaucements la même semaine : en file vers l'extérieur.
  const marques = $derived(exauces.map((k, i) => ({ k, rang: exauces.slice(0, i).filter((x) => x === k).length })));
</script>

<div class="annee">
  <svg viewBox="0 0 392 360" role="img" aria-label="L’année semaine par semaine, {exauces.length} prière{exauces.length > 1 ? 's' : ''} exaucée{exauces.length > 1 ? 's' : ''}">
    <circle cx="196" cy="180" r="73" fill="none" stroke="var(--trait)" />
    <g opacity={vue === 'exaucees' ? 0.45 : 1}>
      {#each semaines as s, k (k)}
        {@const a = point(k, 82)}
        {@const b = point(k, 82 + long(s))}
        <path d="M{a[0]} {a[1]}L{b[0]} {b[1]}" stroke={k === courante ? 'var(--rouge)' : s.jours > 1 ? 'var(--encre)' : s.jours ? 'var(--gris)' : 'var(--moyen)'} stroke-width="6" stroke-linecap="round" />
      {/each}
    </g>
    <g opacity={vue === 'jours' ? 0.15 : 1}>
      {#each marques as m, i (i)}
        {@const c = point(m.k, 160 - m.rang * 15)}
        <circle cx={c[0]} cy={c[1]} r="6.5" fill="none" stroke="var(--encre)" stroke-width="1.5" />
        <circle cx={c[0]} cy={c[1]} r="2.5" fill="var(--encre)" />
      {/each}
    </g>
  </svg>
  <div><strong>{nombre}</strong><span>{unite}</span></div>
</div>

<style>
  .annee { position: relative; width: 100%; max-width: 392px; margin: -8px auto 0; flex: none; }
  svg { display: block; width: 100%; height: auto; }
  div div { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; text-align: center; }
  strong { font-family: var(--serif); font-weight: 500; font-size: 48px; line-height: 1; }
  span { font-size: 11px; color: var(--gris); max-width: 100px; line-height: 1.2; }
</style>
