<script lang="ts">
  // En prière : un tour après l'autre, jusqu'à l'Amen.
  import Supprimer from '../composants/Supprimer.svelte';
  import { horloge } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { theme } from '../../../ui/theme.svelte.ts';
  import { preparerSon, sonner } from '../../priere/son.ts';
  import { abandonner, allerAuTour, amen, pauser, reprendre, ui } from '../direct.svelte.ts';
  import { annonce, minuteur, resteTour, secondes, TOI, TOUS } from '../tours.ts';
  import { initiale } from '../logique.ts';

  const d = $derived(ui.direct!);
  const t = $derived(d.tours[d.i]);
  const reste = $derived(resteTour(d, horloge.maintenant));
  const pause = $derived(d.depuis === null);
  const dernier = $derived(d.i === d.tours.length - 1);
  const part = $derived(d.tourMin ? Math.min(1, Math.max(0, 1 - reste / (d.tourMin * 60))) : (reste % 60) / 60);
  const C = 2 * Math.PI * 140;

  // Un son doux quand le temps du tour est écoulé : une fois par tour.
  let sonne = -1;
  $effect(() => { if (d.tourMin && reste <= 0 && reste > -3 && !pause && sonne !== d.i) { sonne = d.i; sonner(); } });

  // L'écran reste allumé tant qu'on prie, si l'appareil l'accepte.
  $effect(() => {
    if (pause) return;
    let verrou: { release(): Promise<void> } | null = null, fini = false;
    const demander = async () => {
      try {
        const v = await (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock?.request('screen');
        if (fini) void v?.release(); else verrou = v ?? null;
      } catch { /* refusé : l'écran s'éteindra, le temps continue */ }
    };
    const retour = () => { if (document.visibilityState === 'visible') void demander(); };
    void demander();
    document.addEventListener('visibilitychange', retour);
    return () => { fini = true; document.removeEventListener('visibilitychange', retour); void verrou?.release().catch(() => {}); };
  });

  let racine = $state<HTMLElement>();
  $effect(() => {
    void theme.mode;
    if (!racine) return;
    const papier = getComputedStyle(racine).getPropertyValue('--papier').trim();
    document.body.style.background = papier;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', papier);
    return () => { document.body.style.background = ''; };
  });

  function quitter() { pauser(); routeur.aller('/ensemble'); }
  const suivant = () => { preparerSon(); allerAuTour(d.i + 1); };
</script>

<div class="signet direct" bind:this={racine}>
  <header>
    <button type="button" class="rond" aria-label="Quitter la prière" onclick={quitter}>×</button>
    <div class="barres" aria-label="Tour {d.i + 1} sur {d.tours.length}" role="img">
      {#each d.tours as x, i (i)}<span class:fait={i <= d.i}></span>{/each}
    </div>
    <button type="button" class="rond pause" aria-label={pause ? 'Reprendre' : 'Pause'} onclick={() => { preparerSon(); if (pause) reprendre(); else pauser(); }}>{pause ? '▶' : 'II'}</button>
  </header>
  <main>
    <div class="cadran" class:vit={!pause}>
      <span class="onde o1" aria-hidden="true"></span><span class="onde o2" aria-hidden="true"></span><span class="onde o3" aria-hidden="true"></span>
      <svg viewBox="0 0 340 340" aria-hidden="true">
        <circle cx="170" cy="170" r="140" fill="none" stroke="var(--cadre)" stroke-width="12" />
        <circle cx="170" cy="170" r="140" fill="none" stroke="var(--encre)" stroke-width="12" transform="rotate(-90 170 170)" stroke-dasharray="{C * part} {C}" />
        <circle cx="170" cy="30" r="11" fill="var(--rouge)" stroke="var(--papier)" stroke-width="3" transform="rotate({360 * part} 170 170)" />
      </svg>
      <div class="dedans">
        <p class="rubrique" aria-live="polite">{pause ? 'En pause' : annonce(t.qui)}</p>
        <p class="reste" role="timer" aria-label={d.tourMin ? 'Temps restant' : 'Temps du tour'}>{minuteur(reste)}</p>
        <p class="total">{minuteur(secondes(d, horloge.maintenant))} ensemble</p>
      </div>
    </div>
    <h1 class:long={t.titre.length > 24} class:tres={t.titre.length > 52}>{t.titre}</h1>
    {#if t.point}<p class="point">{t.point}</p>{/if}
    <div class="presents">
      {#each [TOI, ...d.noms] as q (q)}
        <span class="present" class:actif={t.qui === q || t.qui === TOUS}><i aria-hidden="true">{initiale(q)}</i>{q}</span>
      {/each}
    </div>
    <blockquote>
      <p>« Car là où deux ou trois sont assemblés en mon nom, je suis au milieu d’eux. »</p>
      <cite>Matthieu 18:20</cite>
    </blockquote>
    {#if pause}<div class="abandon"><Supprimer label="Abandonner sans rien noter" encore="Toucher encore pour abandonner" faire={abandonner} /></div>{/if}
  </main>
  <footer>
    {#if !dernier}<button type="button" class="second" onclick={suivant}>Tour suivant</button>{/if}
    <button type="button" class="noir" onclick={amen}>Amen · noter ce qu’on a reçu</button>
  </footer>
</div>

<style>
  .direct { height: 100dvh; display: flex; flex-direction: column; }
  header { flex: none; display: flex; align-items: center; gap: 16px; padding: calc(var(--haut-sûr) + 10px) 24px 0; }
  .rond { width: 44px; height: 44px; flex: none; border-radius: 22px; border: 1px solid var(--trait); background: none; color: var(--encre); font-size: 22px; padding: 0; }
  .pause { font-size: 14px; font-weight: 700; }
  .barres { flex: 1; display: flex; gap: 6px; }
  .barres span { flex: 1; height: 4px; border-radius: 2px; background: var(--trait); }
  .barres span.fait { background: var(--encre); }
  main { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; align-items: center; padding: 8px 24px 4px; text-align: center; }
  .cadran { position: relative; width: min(340px, 40dvh, 100%); aspect-ratio: 1; flex: none; margin-top: 6px; }
  .cadran svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .onde { position: absolute; border-radius: 50%; border: 1px solid var(--trait); box-sizing: border-box; }
  .o1 { inset: 0; border-color: var(--cadre); }
  .o2 { inset: 4%; }
  .o3 { inset: 15%; }
  .vit .onde { animation: respire 8s ease-in-out infinite; }
  .vit .o2 { animation-delay: 0.4s; }
  .vit .o1 { animation-delay: 0.8s; }
  @keyframes respire { 50% { transform: scale(1.035); } }
  @media (prefers-reduced-motion: reduce) { .vit .onde { animation: none; } }
  .dedans { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .dedans p { margin: 0; }
  .dedans .rubrique { font-size: 14px; letter-spacing: 0.14em; max-width: 68%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .reste { font-family: var(--serif); font-weight: 500; font-size: 76px; line-height: 1.08; font-variant-numeric: tabular-nums; }
  .total { font-size: 13px; color: var(--gris); font-variant-numeric: tabular-nums; }
  h1 { flex: none; margin: 16px 0 0; font-size: 48px; line-height: 1.06; text-wrap: balance; overflow-wrap: anywhere; }
  h1.long { font-size: 36px; }
  h1.tres { font-size: 27px; }
  .point { flex: none; margin: 8px 0 0; font-size: 17px; color: var(--gris); overflow-wrap: anywhere; }
  .presents { flex: none; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 18px; }
  .present { display: flex; align-items: center; gap: 10px; min-height: 52px; box-sizing: border-box; padding: 0 20px 0 5px; border-radius: 26px; border: 1px solid var(--trait); color: var(--gris); font-weight: 600; font-size: 15px; }
  .present i { width: 40px; height: 40px; border-radius: 20px; display: flex; align-items: center; justify-content: center; background: var(--cadre); color: var(--encre); font-family: var(--serif); font-weight: 500; font-style: normal; font-size: 18px; }
  .present.actif { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  blockquote { flex: none; width: 100%; margin: auto 0 0; padding: 14px 0 0; border-top: 1px solid var(--trait); color: var(--gris); }
  blockquote p { margin: 12px 0 4px; font-family: var(--serif); font-size: 16px; line-height: 1.45; }
  cite { font-style: normal; font-size: 12px; }
  .abandon { flex: none; display: flex; justify-content: center; }
  footer { flex: none; display: flex; gap: 10px; padding: 8px 22px calc(var(--bas-sûr) + 14px); }
  footer .noir { flex: 1; min-width: 0; line-height: 1.25; padding: 6px 10px; }
  footer .second { width: auto; flex: none; padding: 0 16px; }
</style>
