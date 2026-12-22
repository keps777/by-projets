<script lang="ts">
  // La rencontre : Silence, Méditer, Prier, Obéir, chronométrée et gardée à chaque frappe (spec §21).
  import { tick, untrack } from 'svelte';
  import { routeur } from '../../routeur.svelte.ts';
  import { horloge } from '../../data/temps.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import Coque from '../commun/Coque.svelte';
  import Entete from './Entete.svelte';
  import Mediter from './Mediter.svelte';
  import Points from './Points.svelte';
  import Prier from './Prier.svelte';
  import Obeir from './Obeir.svelte';
  import { enCours } from './etat.svelte.ts';
  import { ETAPES, blocDuVerset, nettoyerBlocs, refBloc, type Etape } from './modele.ts';
  import { SILENCE_MAX_MS, chrono } from './suite.ts';

  const b = $derived(enCours.b);
  const bloc = $derived(b?.blocs.find((x) => x.id === routeur.params.get('v')) ?? null);
  const ouvert = $derived(bloc?.id ?? null);
  const secondes = $derived(b ? Math.max(0, (horloge.maintenant - b.debut) / 1000) : 0);
  let viser = $state(0);

  // Le verset touché dans le texte : le grand bouton écrit dessus.
  let choisi = $state<number | null>(null);
  let mediter = $state<Mediter>();
  const passage = $derived(b ? `${b.version}.${b.lecture.l}.${b.lecture.c}` : '');
  $effect(() => { void passage; untrack(() => { choisi = null; }); });
  const noteChoisie = $derived(b && choisi ? blocDuVerset(b.blocs, b.lecture.l, b.lecture.c, choisi) : undefined);
  const labelEcrire = $derived(!noteChoisie ? `Écrire sur le verset ${choisi}` : noteChoisie.a > noteChoisie.de ? `Écrire sur les versets ${noteChoisie.de}-${noteChoisie.a}` : `Écrire sur le verset ${noteChoisie.de}`);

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
  async function aller(e: Etape) {
    enCours.changer({ etape: e });
    if (e !== 3) { haut(); return; }
    await tick();
    document.getElementById('rdqd-toi')?.scrollIntoView({ block: 'start' });
  }

  function ouvrir(id: string, verset: number) { viser = verset; choisi = null; routeur.aller(`/rdqd/rencontre?v=${id}`); }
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

  const titre = $derived(bloc ? refBloc(bloc) : b ? ETAPES[b.etape] : 'Rencontre');
  const action = $derived(
    !b || bloc ? null
    : b.etape === 0 ? { label: 'Je suis prêt à lire', onclick: () => aller(1) }
    : b.etape === 1 ? (choisi ? { label: labelEcrire, onclick: () => mediter?.ecrire() } : { label: 'Prier sur ce que j’ai vu', onclick: () => aller(2) })
    : { label: 'Amen', onclick: amen }
  );
  const secondaire = $derived(b && !bloc && b.etape === 1 && choisi ? { label: 'Prier', onclick: () => aller(2) } : null);
</script>

<Coque {titre} {action} {secondaire}>
  <span class="rdqd-cote" hidden></span>
  {#if b}
    {#snippet temps()}<span class="chrono">{chrono(secondes)}{b.objectif ? ` · ${b.objectif} minutes` : ''}</span>{/snippet}
    {#snippet barres()}
      <nav class="etapes" aria-label="Étapes">
        {#each ETAPES as nom, i (nom)}
          <button type="button" class:passe={i <= b.etape} aria-current={b.etape === i ? 'step' : undefined}
            onclick={async () => { if (bloc) fermer(); await aller(i as Etape); }}>{nom}</button>
        {/each}
      </nav>
    {/snippet}
    {#if bloc}
      <Entete retour="Texte" repli="/rdqd/rencontre" droite={temps} sous={barres} />
    {:else}
      <div class="rdqd-propre">
        <div class="haut">
          <button type="button" aria-label="Retour" onclick={() => (b.etape >= 2 ? aller(1) : routeur.retour('/rdqd'))}><span aria-hidden="true">‹</span> {b.etape >= 2 ? 'Texte' : 'Fermer'}</button>
          {@render temps()}
        </div>
        {@render barres()}
      </div>
    {/if}

    {#if b.objectif && secondes >= b.objectif * 60}
      <p class="atteint" role="status">Les {b.objectif} minutes sont là. <button type="button" class="lien" onclick={amen}>Dire Amen</button> ou continue.</p>
    {/if}
    {#if bloc}
      <Points {b} {bloc} {fermer} />
    {:else if b.etape === 0}
      <div class="silence">
        <h1>Silence</h1>
        <p class="verset">« Tenez-vous tranquilles, et sachez que je suis Dieu.&nbsp;»</p>
        <p class="discret">Psaumes 46:10</p>
        <p class="discret consigne">Pose le téléphone. Demande-Lui de te parler. Puis lis.</p>
      </div>
    {:else if b.etape === 1}
      <Mediter bind:this={mediter} {b} {viser} {ouvrir} {choisi} onchoisir={(n) => (choisi = n)} />
    {:else}
      <Prier {b} />
      <Obeir {b} />
    {/if}
  {/if}
</Coque>

<style>
  .haut { display: flex; align-items: center; justify-content: space-between; min-height: 44px; padding-right: 46px; margin-top: -4px; }
  .haut button { min-height: 44px; min-width: 44px; padding: 0; background: none; border: 0; font-size: 15px; color: var(--gris); text-align: left; }
  .chrono { font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; }
  .etapes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-top: 4px; padding-right: 46px; }
  .etapes button { position: relative; min-height: 44px; padding: 14px 0 0; background: none; border: 0; text-align: left; font-size: 12px; color: var(--gris); display: flex; align-items: flex-start; }
  .etapes button::before { content: ''; position: absolute; left: 0; right: 0; top: 4px; height: 4px; border-radius: 2px; background: var(--trait); }
  .etapes button.passe::before { background: var(--encre); }
  .etapes button[aria-current='step'] { color: var(--encre); font-weight: 700; }
  .silence { padding: 14px 0; }
  .silence h1 { font-size: 40px; }
  .silence .verset { font-family: var(--serif); font-size: 32px; line-height: 1.28; margin: 36px 0 10px; }
  .consigne { margin-top: 40px; font-size: 16px; }
  .atteint { font-size: 14px; margin-bottom: 12px; }
</style>
