<script lang="ts">
  // 7. Noter après : une page de cahier, puis la suite.
  import { untrack } from 'svelte';
  import Coque from '../../commun/Coque.svelte';
  import { nouvelId } from '@core/ids.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Icone from '../composants/Icone.svelte';
  import Vide from '../composants/Vide.svelte';
  import FormProche from '../composants/FormProche.svelte';
  import { gesteDu, pasCourant } from '../logique.ts';
  import { jourLong } from '../formats.ts';
  import { gesteDe, GESTES, MOTS, type Genre, type Mot } from '../modele.ts';
  import { aPoint, chemin, cocherPas, compterPartage, ecrireEntree, ecrireProche, noterGeste, proche, proches } from '../magasin.ts';

  let { id = '' }: { id?: string } = $props();
  let qui = $state(untrack(() => id));
  let genre = $state<Genre | undefined>(GESTES.find((g) => g.id === routeur.params.get('genre'))?.id);
  let texte = $state(''), mot = $state<Mot | undefined>();
  let suite = $state(false), suiteGenre = $state<Genre>('appel'), suiteJour = $state('');
  let prier = $state(false), intention = $state('');
  let partage = $state(false), minutes = $state('');
  let ajout = $state(false);
  const p = $derived(proche(qui));
  const gens = $derived(proches());
  const min = $derived(Number(minutes.replace(/\D/g, '')) || 0);
  const rien = $derived(!genre && !texte.trim() && !suite && !(prier && intention.trim()) && !(partage && min));

  function garder() {
    const lui = proche(qui);
    if (!lui || rien) return;
    const jour = aujourdhui(), t = texte.trim();
    let prochain = lui.prochain;
    if (genre) {
      noterGeste(qui, genre, jour);
      // Le geste prévu est accompli.
      const prevu = gesteDu(lui, jour), pas = pasCourant(chemin(qui) ?? undefined);
      if (prevu?.genre === genre) {
        prochain = undefined;
        // S'il venait du chemin, son pas est coché aussi.
        if (pas && prevu.texte === pas.titre) cocherPas(qui, pas.id);
      }
    }
    if (suite) prochain = { genre: suiteGenre, texte: '', jour: suiteJour || undefined };
    const demande = prier ? intention.trim() : '';
    ecrireProche({
      ...lui, prochain,
      question: mot === 'question' && t ? t : lui.question,
      intentions: demande && !lui.intentions.includes(demande) ? [...lui.intentions, demande] : lui.intentions
    });
    if (t) ecrireEntree({ id: nouvelId(), proche: qui, jour, texte: t, mot });
    if (partage && min) compterPartage(min * 60);
    routeur.aller(t ? '/winning-famille/cahier' : `/winning-famille/proche/${qui}`, true);
  }
</script>

<Coque titre={genre ? gesteDe(genre).apres : 'Noter'} surtitre={p?.nom ?? ''} retour="/winning-famille" action={gens.length ? { label: 'Garder dans le cahier', onclick: garder, desactive: !p || rien } : { label: 'Ajouter un proche', onclick: () => (ajout = true) }}>
  {#if !gens.length}
    <Vide titre="Personne encore" texte="Ajoute un proche pour écrire ce que tu vis avec." />
  {:else}
    <div class="form">
      {#if !id}
        <div class="puces" role="group" aria-label="Avec qui">{#each gens as x (x.id)}<button type="button" class="puce" aria-pressed={qui === x.id} onclick={() => (qui = x.id)}>{x.nom}</button>{/each}</div>
      {/if}
      <div class="page">
        <span class="spirale" aria-hidden="true"></span>
        <p class="rubrique">{jourLong(aujourdhui())}</p>
        <textarea aria-label="Ce que je garde" rows="5" placeholder="Ce qui s’est dit, ce que tu as vu…" bind:value={texte}></textarea>
      </div>
      <p class="discret prive">Privé. Rien de sensible : pas de santé, d’argent ni de disputes.</p>
      <div class="mots" role="group" aria-label="Mot-clé">
        {#each MOTS as m (m.id)}<button type="button" class="carte" aria-pressed={mot === m.id} onclick={() => (mot = mot === m.id ? undefined : m.id)}><Icone nom={m.icone} />{m.nom}</button>{/each}
      </div>
      <div class="puces" role="group" aria-label="Geste fait">
        {#each GESTES as g (g.id)}<button type="button" class="puce" aria-pressed={genre === g.id} onclick={() => (genre = genre === g.id ? undefined : g.id)}>{g.nom}</button>{/each}
      </div>
      <label class="case"><input type="checkbox" bind:checked={suite} />Prévoir la suite</label>
      {#if suite}
        <div class="deux">
          <label>La suite<select class="champ" bind:value={suiteGenre}>{#each GESTES as g (g.id)}<option value={g.id}>{g.nom}</option>{/each}</select></label>
          <label>Quel jour<input class="champ" type="date" bind:value={suiteJour} /></label>
        </div>
      {/if}
      <label class="case"><input type="checkbox" bind:checked={prier} />Ajouter à ma prière</label>
      {#if prier}<input class="champ" aria-label="Intention de prière" placeholder="Sa paix, sa joie…" bind:value={intention} />{/if}
      {#if aPoint('EVANG')}
        <label class="case"><input type="checkbox" bind:checked={partage} />J’ai partagé l’Évangile</label>
        {#if partage}<label>Minutes à compter au point EVANG<input class="champ" inputmode="numeric" bind:value={minutes} /></label>{/if}
      {/if}
    </div>
  {/if}
  <FormProche ouvert={ajout} onfermer={() => (ajout = false)} />
</Coque>

<style>
  /* La page reste blanche, de jour comme de nuit. */
  .page { position: relative; background: #f7f7f5; color: #111112; border: 1px solid var(--trait); border-radius: 14px; padding: 16px 18px 14px 40px; box-shadow: 4px 4px 0 var(--cadre); }
  .spirale { position: absolute; left: 8px; top: 16px; bottom: 16px; width: 10px; background: radial-gradient(circle, #111112 4px, transparent 4.500px) 0 0 / 10px 32px repeat-y; }
  .page .rubrique { margin: 0 0 6px; color: #5c5c61; }
  textarea { display: block; width: 100%; box-sizing: border-box; border: 0; resize: vertical; padding: 0; color: #111112; font-family: var(--serif); font-size: 20px; line-height: 36px; background: repeating-linear-gradient(transparent 0 35px, #d6d6d0 35px 36px); background-attachment: local; }
  textarea::placeholder { color: #8a8a8e; }
  .prive { margin: 0; font-size: 12px; }
  .mots { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .mots button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-height: 74px; font-size: 12px; font-weight: 600; padding: 0; }
  .mots button[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .deux { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
</style>
