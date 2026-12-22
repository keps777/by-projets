<script lang="ts">
  // Plan stylisé (décor, pas une carte réelle) : le rendez-vous, le chemin, le lieu.
  let { rdv = '', lieu = '', vide = false }: { rdv?: string; lieu?: string; vide?: boolean } = $props();
  const court = (t: string, n: number) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t);
  const arbres = [[232, 150], [296, 144], [230, 204], [298, 206], [36, 282], [58, 294], [338, 286], [360, 276]];
</script>

<svg viewBox="0 0 392 350" width="100%" role="img" aria-label={vide ? 'Plan' : `Plan : ${[rdv, lieu].filter(Boolean).join(', puis ') || 'lieu à préciser'}`} style="display:block; border-radius:18px">
  <rect width="392" height="350" rx="18" class="bloc" />
  <g class="rue">
    <path d="M196 0V350" stroke-width="16" />
    <path d="M0 248H392" stroke-width="15" />
    <path d="M0 82L176 150L392 108" stroke-width="15" />
  </g>
  <g class="ilot">
    {#each [[14, 14, 78, 60], [104, 14, 52, 60], [236, 14, 66, 44], [314, 14, 64, 90], [14, 96, 120, 48], [14, 160, 60, 70], [86, 160, 70, 34], [314, 126, 64, 104], [14, 266, 130, 44], [236, 266, 60, 44], [314, 266, 64, 70], [14, 322, 170, 28], [214, 322, 88, 28]] as [x, y, w, h] (x + '-' + y)}
      <rect {x} y={y} width={w} height={h} rx="6" />
    {/each}
  </g>
  <g class="trait">
    {#each arbres as [x, y] (x + '-' + y)}<path d="M{x} {y - 12}c-9 3-9 20 0 20s9-17 0-20zM{x} {y}v14" />{/each}
    <path d="M232 182l13-10 13 10M235 182v12h20v-12M264 174l13-10 13 10M267 174v12h20v-12M248 208l13-10 13 10M251 208v12h20v-12" />
  </g>
  {#if !vide}
    <path d="M60 46V104L196 160V230H264" class="chemin" />
    <g class="rdv">
      <circle cx="60" cy="40" r="15" />
      <path d="M54 34h12v10H54zM54 39h12M56 44v3M64 44v3" />
    </g>
    <circle cx="274" cy="232" r="21" class="halo" />
    <circle cx="274" cy="232" r="10" class="ici" />
    {#if rdv}<text x="84" y="45">{court(rdv, 30)}</text>{/if}
    <!-- Un nom court tient à côté du point, un long passe dessous. -->
    {#if lieu && lieu.length <= 11}<text x="300" y="237">{lieu}</text>
    {:else if lieu}<text x="378" y="274" text-anchor="end">{court(lieu, 34)}</text>{/if}
  {/if}
</svg>

<style>
  .bloc { fill: var(--carte-papier); }
  .rue { stroke: var(--papier); fill: none; }
  .ilot { fill: var(--cadre); opacity: 0.7; }
  .trait { stroke: var(--gris); stroke-width: 1.2; fill: none; }
  .chemin { stroke: var(--encre); stroke-width: 2.6; stroke-linecap: round; stroke-dasharray: 0.1 9; fill: none; }
  .rdv circle { fill: var(--papier); stroke: var(--encre); stroke-width: 1.5; }
  .rdv path { stroke: var(--encre); stroke-width: 1.3; fill: none; }
  .ici { fill: var(--rouge); }
  .halo { fill: none; stroke: var(--rouge); stroke-opacity: 0.45; stroke-width: 1.5; }
  text { fill: var(--encre); font: 600 13px var(--sans); paint-order: stroke; stroke: var(--carte-papier); stroke-width: 4; stroke-linejoin: round; }
</style>
