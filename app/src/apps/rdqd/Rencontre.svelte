<script lang="ts">
  // La rencontre : Silence, Méditer, Prier, Obéir, chronométrée et gardée à chaque frappe (spec §21).
  import { untrack } from 'svelte';
  import { routeur } from '../../routeur.svelte.ts';
  import { horloge } from '../../data/temps.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import Coque from '../commun/Coque.svelte';
  import Mediter from './Mediter.svelte';
  import Points from './Points.svelte';
  import Prier from './Prier.svelte';
  import Obeir from './Obeir.svelte';
  import { enCours } from './etat.svelte.ts';
  import { ETAPES, nettoyerBlocs, refBloc, type Etape } from './modele.ts';
  import { SILENCE_MAX_MS, chrono } from './suite.ts';

  const b = $derived(enCours.b);
  const bloc = $derived(b?.blocs.find((x) => x.id === routeur.params.get('v')) ?? null);
  const ouvert = $derived(bloc?.id ?? null);
  const secondes = $derived(b ? Math.max(0, (horloge.maintenant - b.debut) / 1000) : 0);
  let viser = $state(0);

  // Reprise après une longue absence : le chrono repart de ce qui avait été vécu.
  if (enCours.b && Date.now() - enCours.b.activite > SILENCE_MAX_MS) enCours.changer({});

  // Pas de rencontre en cours : on revient à l'accueil.
  $effect(() => { if (!b && routeur.chemin === '/rdqd/rencontre') routeur.aller('/rdqd', true); });
  // Retour au texte (bouton, flèche ou geste de l'iPhone) : ce qui est écrit devient un point, les passages vides s'effacent.
  $effect(() => {
    if (ouvert) return;
    untrack(() => {
      enCours.poserSaisie();
      const x = enCours.b;
      if (x && x.blocs.some((q) => !q.points.some((p) => p.t.trim()))) enCours.changer({ blocs: nettoyerBlocs(x.blocs) });
    });
  });

  const haut = () => requestAnimationFrame(() => document.querySelector('.defile')?.scrollTo({ top: 0 }));
  function aller(e: Etape) { enCours.changer({ etape: e }); haut(); }

  function ouvrir(id: string, verset: number) { viser = verset; routeur.aller(`/rdqd/rencontre?v=${id}`); }
  const fermer = () => routeur.retour('/rdqd/rencontre');

  function amen() {
    enCours.poserSaisie();
    const x = enCours.b;
    if (!x) return;
    if (Date.now() - x.debut < 60_000 && !x.blocs.some((q) => q.points.length) && !x.priere.trim() && !x.pas.trim()) {
      enCours.abandonner(); dire('Moins d’une minute, rien d’écrit : rien n’est enregistré'); routeur.aller('/rdqd', true); return;
    }
    const fin = enCours.terminer();
    if (fin) routeur.aller(`/rdqd/page/${fin.rencontre.id}?amen=1${fin.oubliee ? '&oubliee=1' : ''}`, true);
  }

  const titre = $derived(bloc ? refBloc(bloc) : b ? `${ETAPES[b.etape]}.` : 'Rencontre.');
  const action = $derived(
    !b ? null
    : bloc ? { label: 'Revenir au texte', onclick: fermer }
    : b.etape === 0 ? { label: 'Je suis prêt à lire', onclick: () => aller(1) }
    : b.etape === 1 ? { label: 'Prier sur ce que j’ai vu', onclick: () => aller(2) }
    : b.etape === 2 ? { label: 'Obéir', onclick: () => aller(3) }
    : { label: 'Amen', onclick: amen }
  );
</script>

<Coque {titre} surtitre={`${chrono(secondes)}${b?.objectif ? ` · ${b.objectif} minutes` : ''}`} retour={bloc ? '/rdqd/rencontre' : '/rdqd'} {action}>
  {#if b}
    {#if b.objectif && secondes >= b.objectif * 60}
      <p class="atteint" role="status">Les {b.objectif} minutes sont là. <button type="button" class="lien" onclick={amen}>Dire Amen</button> ou continue.</p>
    {/if}
    {#if bloc}
      <Points {b} {bloc} />
    {:else}
      <nav class="etapes" aria-label="Étapes">
        {#each ETAPES as nom, i (nom)}<button type="button" aria-current={b.etape === i ? 'step' : undefined} onclick={() => aller(i as Etape)}>{nom}</button>{/each}
      </nav>
      {#if b.etape === 0}
        <div class="silence">
          <p class="verset">« Tenez-vous tranquilles, et sachez que je suis Dieu.&nbsp;»</p>
          <p class="discret">Psaumes 46:10</p>
          <p class="discret consigne">Pose le téléphone. Demande-Lui de te parler. Puis lis.</p>
        </div>
      {:else if b.etape === 1}
        <Mediter {b} {viser} {ouvrir} />
      {:else if b.etape === 2}
        <Prier {b} />
      {:else}
        <Obeir {b} />
      {/if}
    {/if}
  {/if}
</Coque>

<style>
  .etapes { display: flex; justify-content: space-between; margin: -6px 0 20px; border-bottom: 1px solid var(--trait); }
  .etapes button { min-height: 44px; padding: 0 8px; background: none; border: 0; border-bottom: 3px solid transparent; margin-bottom: -1px; font-size: 14px; color: var(--gris); }
  .etapes button[aria-current='step'] { color: var(--encre); font-weight: 700; border-bottom-color: var(--rouge); }
  .silence { padding: 36px 0; }
  .silence .verset { font-family: var(--serif); font-size: 32px; line-height: 1.28; margin-bottom: 10px; }
  .consigne { margin-top: 40px; font-size: 16px; }
  .atteint { font-size: 14px; margin: -8px 0 12px; }
</style>
