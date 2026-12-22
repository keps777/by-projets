<script lang="ts">
  // « La Bible, falsifiée ? » : des copies plus anciennes que le Coran. Dates larges, à relire (spec §30).
  const REPERES = [
    { x: 52, nom: 'Ésaïe', date: 'av. J.-C.', dessin: 'M22 90h44v50H22zM16 86a6 6 0 0 1 6 6v46a6 6 0 0 1-12 0V92a6 6 0 0 1 6-6M72 86a6 6 0 0 1 6 6v46a6 6 0 0 1-12 0V92a6 6 0 0 1 6-6M30 103h28M30 112h28M30 121h28M30 130h28' },
    { x: 150, nom: 'Jean, P52', date: 'très ancien', dessin: 'M130 90l32-4 3 10 9 3-6 38-22-6-14 9-6-24zM140 104h22M140 113h25M140 122h20' },
    { x: 244, nom: 'Sinaïticus', date: 'IVᵉ siècle', dessin: 'M212 90c11-5 22-4 32 3 10-7 21-8 32-3v50c-11-4-22-3-32 4-10-7-21-8-32-4zM244 93v51M219 103h18M219 112h18M219 121h18M251 103h18M251 112h18M251 121h18' },
    { x: 348, nom: 'Coran', date: 'VIIᵉ siècle', dessin: '' }
  ];
</script>

<p class="chiffre"><span class="nombre">250</span><span>ans et plus avant le Coran, un Nouveau Testament entier copié</span></p>
<div class="dessin frise">
  <svg viewBox="0 70 392 130" role="img" aria-label="Manuscrits : Ésaïe avant Jésus-Christ, un fragment très ancien de Jean, le Sinaïticus au IVe, puis le Coran au VIIe">
    <path d="M8 166H388" stroke="var(--encre)" stroke-width="3" stroke-linecap="round" />
    {#each REPERES as r (r.nom)}
      {#if r.dessin}<path d={r.dessin} fill="none" stroke="var(--encre)" stroke-width="1.4" stroke-linejoin="round" />{/if}
      <circle cx={r.x} cy="166" r={r.dessin ? 6 : 9} fill={r.dessin ? 'var(--encre)' : 'var(--rouge)'} stroke="var(--papier)" stroke-width="2.5" />
      <text x={r.x} y="186" text-anchor="middle" font-size="13" font-weight="600">{r.nom}</text>
      <text x={r.x} y="199" text-anchor="middle" font-size="12" style="fill: var(--gris)">{r.date}</text>
    {/each}
  </svg>
</div>

<style>
  .frise { margin-bottom: 14px; }
  .chiffre { display: flex; align-items: center; gap: 14px; margin: 0 0 12px; font-family: var(--serif); font-size: 19px; line-height: 1.25; }
  .nombre { font-size: 96px; line-height: 1; letter-spacing: -0.04em; }
</style>
