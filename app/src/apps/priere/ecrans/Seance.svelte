<script lang="ts">
  // La prière guidée : un moment à la fois, son décompte, pause, passage, jusqu'à l'Amen (spec §22).
  import Nu from '../composants/Nu.svelte';
  import Louange from './moments/Louange.svelte';
  import Repentance from './moments/Repentance.svelte';
  import Merci from './moments/Merci.svelte';
  import Demandes from './moments/Demandes.svelte';
  import Attente from './moments/Attente.svelte';
  import Amen from './moments/Amen.svelte';
  import { horloge } from '../../../data/temps.svelte.ts';
  import { etatChrono, reglages, secondesChrono } from '../magasin.svelte.ts';
  import { dureeChrono } from '../logique.ts';
  import { NOMS_MOMENTS } from '../modele.ts';
  import { momentDe, reste } from '../seance.ts';
  import { amen, fermer, passerA, pauser, relancer, ui } from '../etat.svelte.ts';
  import { sonner } from '../son.ts';

  const p = $derived(ui.priere!);
  const moment = $derived(momentDe(p));
  const choix = $derived(reglages());
  const restant = $derived(reste(p, choix.durees, horloge.maintenant));
  const temps = $derived(dureeChrono(restant));
  const dernier = $derived(p.pas === p.moments.length - 1);
  const pause = $derived(!p.amen && (p.depuis === null || etatChrono() !== 'cours'));
  /** Le bouton du moment (« Recevoir le pardon », « J'ai prié »…), quand il en a un avant de passer. */
  let geste = $state<{ label: string; faire: () => void } | null>(null);

  const suite = $derived.by(() => {
    if (geste) return geste;
    if (dernier) return { label: 'Amen', faire: amen };
    const m = p.moments[p.pas + 1];
    const vers = { louange: 'à la louange', repentance: 'à la repentance', merci: 'au merci', demandes: 'aux demandes', attente: 'à l’attente' }[m];
    return { label: `Passer ${vers}`, faire: () => passerA(p.pas + 1) };
  });

  // À la fin d'un moment : un son doux et le suivant. Jamais pendant qu'on écrit ; le dernier attend.
  const sonnes = new Set<string>();
  $effect(() => {
    if (restant > 0 || pause || p.amen || !choix.durees[moment]) return;
    const champ = document.activeElement;
    if ((champ instanceof HTMLInputElement || champ instanceof HTMLTextAreaElement) && champ.value) return;
    const cle = `${p.debut}.${p.pas}`;
    if (sonnes.has(cle)) return;
    sonnes.add(cle);
    if (choix.son) sonner();
    if (!dernier) passerA(p.pas + 1, choix.durees[moment]);
  });

  // L'écran reste allumé tant qu'on prie, si l'appareil l'accepte.
  const enCours = $derived(!pause && !p.amen);
  $effect(() => {
    if (!enCours) return;
    let verrou: { release(): Promise<void> } | null = null, fini = false;
    const demander = async () => {
      try {
        const v = await (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock?.request('screen');
        if (fini) void v?.release(); else verrou = v ?? null;
      } catch { /* refusé : l'écran s'éteindra, le chrono continue */ }
    };
    const retour = () => { if (document.visibilityState === 'visible') void demander(); };
    void demander();
    document.addEventListener('visibilitychange', retour);
    return () => { fini = true; document.removeEventListener('visibilitychange', retour); void verrou?.release().catch(() => {}); };
  });
</script>

{#snippet compte()}
  <div class="compte">{NOMS_MOMENTS[moment]} · <span role="timer">{temps}</span></div>
{/snippet}
{#snippet barres()}
  <div class="barres">
    {#each p.moments as m, i (m)}
      <button type="button" aria-label={NOMS_MOMENTS[m]} aria-current={i === p.pas ? 'step' : undefined} onclick={() => passerA(i)}><i class:fait={i <= p.pas}></i></button>
    {/each}
  </div>
{/snippet}
{#snippet pied()}
  <!-- Quand le bouton principal fait un geste (pardon, prié), le moment se passe quand même. -->
  {#if geste}<button type="button" class="passer" onclick={() => (dernier ? amen() : passerA(p.pas + 1))}>{dernier ? 'Amen' : 'Passer ce moment'} ›</button>{/if}
  <button type="button" class="second" onclick={pauser}>Pause</button>
  <button type="button" class="noir" onclick={suite.faire}>{suite.label}</button>
{/snippet}

{#if p.amen}
  <Amen />
{:else}
  <Nu {fermer} droite={compte} haut={barres} {pied}>
    <h1 class="sr">{NOMS_MOMENTS[moment]}</h1>
    {#key p.pas}
      {#if moment === 'louange'}<Louange part={1 - restant / (choix.durees.louange || 1)} />
      {:else if moment === 'repentance'}<Repentance bind:geste />
      {:else if moment === 'merci'}<Merci part={1 - restant / (choix.durees.merci || 1)} />
      {:else if moment === 'demandes'}<Demandes bind:geste />
      {:else}<Attente {temps} part={1 - restant / (choix.durees.attente || 1)} noirDAbord={choix.noir} />{/if}
    {/key}
  </Nu>
  {#if pause}
    <div class="signet pause" role="dialog" aria-label="En pause">
      <p class="etat">En pause</p>
      <p class="grand">{temps}</p>
      <p class="nom">{NOMS_MOMENTS[moment]} · {dureeChrono(secondesChrono())} au total</p>
      <button type="button" class="noir" onclick={relancer}>Reprendre</button>
      <button type="button" class="lien" onclick={amen}>Terminer maintenant</button>
    </div>
  {/if}
{/if}

<style>
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .compte { font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; }
  .compte span { color: var(--gris); }
  .barres { display: flex; gap: 5px; }
  .barres button { flex: 1; min-height: 24px; background: none; border: 0; padding: 0; }
  i { display: block; height: 3px; border-radius: 2px; background: var(--trait); }
  i.fait { background: var(--encre); }
  .passer { flex-basis: 100%; min-height: 36px; background: none; border: 0; color: var(--gris); font-size: 14px; text-align: right; padding: 0 4px; }
  .pause { position: fixed; inset: 0; z-index: 20; max-width: 480px; margin: 0 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0 22px; }
  .pause p { margin: 0; }
  .etat { font-size: 14px; color: var(--gris); }
  .grand { font-family: var(--serif); font-size: 96px; line-height: 1.1; font-variant-numeric: tabular-nums; }
  .nom { font-family: var(--serif); font-size: 21px; color: var(--gris); }
  .pause .noir { margin-top: 60px; }
  .pause .lien { margin-top: 14px; color: var(--encre); }
</style>
