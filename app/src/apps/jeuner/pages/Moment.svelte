<script lang="ts">
  // Un moment de prière en trois temps : Lis, Écoute, Demande.
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { noterPriere, projet } from '../depot.ts';
  import { versetDu } from '../versets.ts';

  let { id }: { id: string } = $props();

  let etape = $state(0);
  const p = $derived(projet(id));
  const debut = maintenantLocal();
  const verset = versetDu(debut.jour, debut.minutes);
  const ouvertes = $derived((p?.demandes ?? []).filter((d) => !d.reponse));
  const nomDuMoment = debut.minutes < 11 * 60 ? 'Matin' : debut.minutes < 17 * 60 ? 'Midi' : 'Soir';

  const vue = $derived([
    { mot: 'Lis', texte: `« ${verset.texte} »`, source: `${verset.ref} · Louis Segond 1910` },
    { mot: 'Écoute', texte: 'Respire. Reste en silence.', source: 'Le temps qu’il te faut' },
    { mot: 'Demande', texte: p?.intention ?? 'Présente à Dieu ce que tu as sur le cœur.', source: p?.avec ? `Avec ${p.avec}` : 'Seul avec Dieu' }
  ][etape]);

  function avancer() {
    if (etape < 2) { etape++; return; }
    // La prière compte pour le jour où elle a commencé, même si minuit est passé entre-temps.
    const jeune = p?.jeunes.find((j) => j.jour === debut.jour);
    if (p && jeune) noterPriere(p.id, jeune.id, debut.minutes);
    routeur.aller(`/jeuner/ecrire?genre=recu${p ? '&projet=' + p.id : ''}`, true);
  }
</script>

<div class="moment">
  <Coque titre="Prière" ruban={false} action={{ label: etape < 2 ? 'Continuer' : 'Amen', onclick: avancer }}>
    <div class="haut">
      <div class="etapes" role="img" aria-label="Étape {etape + 1} sur 3">
        {#each [0, 1, 2] as i (i)}<span class:fait={i < etape} class:la={i === etape}></span>{/each}
      </div>
      <button type="button" class="fermer" aria-label="Fermer" onclick={() => routeur.retour('/jeuner')}>×</button>
    </div>
    <p class="rubrique centre">{nomDuMoment}{p ? ` · ${p.intention}` : ''}</p>
    <div class="cercle">
      <svg viewBox="0 0 300 300" aria-hidden="true">
        <circle cx="150" cy="150" r="142" class="bord" />
        <circle cx="150" cy="150" r="122" class="souffle" />
        <circle cx="150" cy="150" r="94" class="coeur" />
      </svg>
      <h2>{vue.mot}</h2>
    </div>
    <p class="texte" aria-live="polite">{vue.texte}</p>
    <p class="discret centre">{vue.source}</p>
    {#if etape === 0}<p class="centre"><a class="lien bas" href="/jeuner/lire">Lire un passage plus long</a></p>{/if}
    {#if etape === 2 && ouvertes.length}
      <ul class="demandes" aria-label="Tes demandes">{#each ouvertes as d (d.id)}<li>{d.texte}</li>{/each}</ul>
    {/if}
  </Coque>
</div>

<style>
  .moment :global(.coque > .defile > header) { display: none; }
  .haut { display: flex; align-items: center; gap: 16px; }
  .etapes { flex: 1; display: flex; gap: 6px; }
  .etapes span { flex: 1; height: 4px; border-radius: 2px; background: var(--trait); }
  .etapes .fait { background: var(--encre); }
  .etapes .la { background: var(--rouge); }
  .fermer { width: 44px; height: 44px; flex: none; border-radius: 50%; border: 1px solid var(--trait); background: none; font-size: 22px; color: var(--gris); }
  .rubrique { margin-top: 22px; }
  .cercle { position: relative; width: min(330px, 100%); margin: 28px auto 0; }
  svg { display: block; width: 100%; }
  .bord { fill: none; stroke: var(--trait); stroke-width: 1.5; }
  .souffle { fill: var(--carte-papier); stroke: var(--gris); stroke-width: 1.5; transform-origin: center; animation: souffle 9s ease-in-out infinite; }
  .coeur { fill: var(--cadre); stroke: var(--trait); }
  h2 { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; margin: 0; font-size: 46px; }
  .texte { margin: 32px 6px 0; text-align: center; font-family: var(--serif); font-size: 23px; line-height: 1.42; text-wrap: balance; }
  .centre { margin-bottom: 0; }
  .demandes { list-style: none; margin: 18px 0 0; padding: 0; }
  .demandes li { border-top: 1px solid var(--trait); padding: 10px 0; text-align: center; overflow-wrap: anywhere; }
  @keyframes souffle { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.09); } }
  @media (prefers-reduced-motion: reduce) { .souffle { animation: none; } }
</style>
