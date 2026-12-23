<script lang="ts">
  // Le point : un cylindre par ligne ; la ligne pointillée est le prévu.
  import { chiffres } from '../logique/argent.ts';
  import type { Ligne } from '../logique/etat.ts';

  let { lignes }: { lignes: Ligne[] } = $props();
  const court: Record<string, string> = { dime: 'Dîme', offrande: 'Offr.', objectifs: 'Objectifs' };
  const PLEIN = 176, BAS = 238;
  const verres = $derived(lignes.map((l, i) => {
    const part = l.prevu > 0 ? l.reel / l.prevu : l.reel > 0 ? 1.25 : 0;
    const haut = BAS - Math.round(Math.min(1.25, part) * PLEIN);
    const budget = l.sorte === 'enveloppe';
    const depasse = budget && l.reel > l.prevu, ok = budget ? l.reel === l.prevu : l.reel >= l.prevu;
    const reste = l.prevu - l.reel;
    const ecart = ok ? '✓' : budget && reste > 0 ? `reste ${chiffres(reste - (reste % 100))}` : (reste < 0 ? '+' : '−') + chiffres(Math.abs(reste));
    return { ...l, x: 16 + i * 64, haut, depasse, ecart, plein: !budget && ok, nom: court[l.sorte] ?? (l.nom.length > 8 ? l.nom.slice(0, 7) + '.' : l.nom) };
  }));
  const large = $derived(Math.max(392, 16 + lignes.length * 64));
</script>

<svg class="dessin" viewBox="0 0 {large} 306" role="img" aria-label={lignes.map((l) => `${l.nom} : ${chiffres(l.reel)} sur ${chiffres(l.prevu)}`).join(', ')}>
  {#each verres as v (v.id)}
    <path d="M{v.x} 62V{BAS}a20 7 0 0 0 40 0V62" fill="var(--carte-papier)" stroke="var(--trait)" stroke-width="1.5" />
    {#if v.haut < BAS}
      <path d="M{v.x} {v.haut}V{BAS}a20 7 0 0 0 40 0V{v.haut}z" fill={v.plein ? 'var(--encre)' : 'var(--moyen)'} />
      <ellipse cx={v.x + 20} cy={v.haut} rx="20" ry="7" fill={v.plein ? 'var(--encre)' : 'var(--sombre)'} stroke="var(--encre)" />
      {#if v.depasse}
        <path d="M{v.x} {v.haut}V62a20 7 0 0 0 40 0V{v.haut}z" fill="var(--rouge)" />
        <ellipse cx={v.x + 20} cy={v.haut} rx="20" ry="7" fill="var(--rouge)" stroke="var(--encre)" />
      {/if}
    {/if}
    <text class="serif-titre" x={v.x + 20} y="264" font-size="17" text-anchor="middle" fill="var(--encre)">{chiffres(v.reel - (v.reel % 100))}</text>
    <text x={v.x + 20} y="282" font-size="12" text-anchor="middle" fill="var(--gris)">{v.nom}</text>
    <text x={v.x + 20} y="300" font-size="13" font-weight="700" text-anchor="middle" fill="var(--encre)">{v.ecart}</text>
  {/each}
  <path d="M4 62H{large - 4}" stroke="var(--gris)" stroke-dasharray="3 5" />
  <text x="4" y="40" font-size="12" fill="var(--gris)">Prévu</text>
</svg>
