<script lang="ts">
  // Le chemin avec un ami : les pas faits, le pas en cours (en rouge), la suite à son rythme.
  let { faits, courant, detail }: { faits: { nom: string; date: string }[]; courant: string; detail: string } = $props();

  const PLACES: [number, number][] = [[34, 252], [196, 228], [128, 160]];
  const ICI: [number, number] = [240, 108];
  // Les derniers pas faits occupent les places les plus proches du pas en cours.
  const poses = $derived(faits.slice(-3).map((f, i, l) => ({ ...f, p: PLACES[3 - l.length + i] })));
  const trace = $derived([...poses.map((f) => f.p), ICI].reduce((d, [x, y], i, l) => {
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = l[i - 1];
    return `${d}C${px} ${py - 46} ${x} ${y + 46} ${x} ${y}`;
  }, ''));
  const court = (t: string) => (t.length > 17 ? `${t.slice(0, 16).trimEnd()}…` : t);
</script>

<div class="dessin">
  <svg viewBox="0 0 392 300" role="img" aria-label={`Pas en cours : ${courant}`}>
    <path d="M0 190C60 150 110 190 170 168S300 170 392 132V300H0Z" fill="var(--carte-papier)" />
    <path d="M0 254C70 226 130 270 210 244S320 254 392 230V300H0Z" fill="var(--cadre)" />
    <g fill="none" stroke="var(--gris)"><ellipse cx="318" cy="164" rx="9" ry="19" /><ellipse cx="340" cy="180" rx="6" ry="14" /><ellipse cx="362" cy="170" rx="5" ry="12" /><path d="M318 183v12M340 194v9M362 182v8" /></g>
    <path d={trace} fill="none" stroke="var(--encre)" stroke-width="4" stroke-linecap="round" />
    <path d="M254 90C274 58 296 40 334 34" fill="none" stroke="var(--gris)" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" />
    {#each poses as f, i (i)}
      {@const droite = f.p[0] > 150}
      <circle cx={f.p[0]} cy={f.p[1]} r="12" fill="var(--encre)" stroke="var(--papier)" stroke-width="3" />
      <path d={`M${f.p[0] - 5} ${f.p[1]}l3.5 4 7-7.5`} fill="none" stroke="var(--papier)" stroke-width="2.2" stroke-linecap="round" />
      <text x={droite ? f.p[0] + 20 : Math.max(8, f.p[0] - 20)} y={droite ? f.p[1] : f.p[1] + 30} font-size="14" font-weight="600" text-anchor={droite || f.p[0] < 60 ? 'start' : 'end'}>{court(f.nom)}</text>
      <text x={droite ? f.p[0] + 20 : Math.max(8, f.p[0] - 20)} y={droite ? f.p[1] + 16 : f.p[1] + 45} font-size="12" text-anchor={droite || f.p[0] < 60 ? 'start' : 'end'} style="fill: var(--gris)">{f.date}</text>
    {/each}
    <circle cx={ICI[0]} cy={ICI[1]} r="15" fill="var(--rouge)" stroke="var(--papier)" stroke-width="3" />
    <text x={ICI[0] + 26} y={ICI[1] + 2} font-size="14" font-weight="600">{court(courant)}</text>
    <text x={ICI[0] + 26} y={ICI[1] + 18} font-size="12" style="fill: var(--gris)">{detail}</text>
    <circle cx="346" cy="32" r="13" fill="var(--papier)" stroke="var(--gris)" stroke-width="2" />
    <text x="346" y="64" text-anchor="middle" font-size="14" font-weight="600">Sa suite</text>
    <text x="346" y="80" text-anchor="middle" font-size="12" style="fill: var(--gris)">à son rythme</text>
  </svg>
</div>
