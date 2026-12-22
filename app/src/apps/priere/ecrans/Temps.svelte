<script lang="ts">
  // Le temps de prière : un écran noir, sobre, qu'on regarde à peine. Le chrono tient même l'app fermée.
  import { untrack } from 'svelte';
  import '../../commun/signet.css';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ISOLES } from '../contenu/refs.ts';
  import { ajouterSujet, ecrirePersonne, ecrireSujet, etatChrono, personnes, secondesChrono, sujets } from '../magasin.svelte.ts';
  import { aPorter, basculerPorte, duree, dureeChrono, ouverts } from '../logique.ts';
  import { refAffichee, texteDe } from '../versets.ts';
  import { amen, commencer, ui } from '../etat.svelte.ts';

  let eteint = $state(false);
  // Ouvert depuis « Sujets » : la liste d'abord.
  let liste = $state(routeur.params.has('sujets'));
  let texte = $state('');
  const etat = $derived(etatChrono());
  const temps = $derived(dureeChrono(secondesChrono()));
  const jour = $derived(aujourdhui());
  // Figé à l'ouverture de la liste : rien ne saute sous le doigt.
  const ordre = untrack(() => [...aPorter(ouverts(sujets())), ...aPorter(personnes())].map((x) => x.id));
  const rang = (id: string) => { const i = ordre.indexOf(id); return i < 0 ? ordre.length : i; };
  const attente = $derived(ouverts(sujets()).sort((a, b) => rang(a.id) - rang(b.id)));
  const proches = $derived(personnes().sort((a, b) => rang(a.id) - rang(b.id)));

  // Fond noir jusque sous la barre d'état, et écran gardé allumé tant que le chrono tourne (si l'iPhone l'accepte).
  $effect(() => {
    document.body.style.background = '#000';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#000000');
    return () => { document.body.style.background = ''; };
  });
  $effect(() => {
    if (etat !== 'cours') return;
    let verrou: { release(): Promise<void> } | null = null, fini = false;
    const demander = async () => {
      try {
        const v = await (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock?.request('screen');
        if (fini) void v?.release(); else verrou = v ?? null;
      } catch { /* refusé (batterie faible…) : l'écran s'éteindra, le chrono continue */ }
    };
    const retour = () => { if (document.visibilityState === 'visible') void demander(); };
    void demander();
    document.addEventListener('visibilitychange', retour);
    return () => { fini = true; document.removeEventListener('visibilitychange', retour); void verrou?.release().catch(() => {}); };
  });

  function ajouter(e: Event) {
    e.preventDefault();
    ajouterSujet(texte);
    texte = '';
  }
  function arreter() { amen(); routeur.aller('/priere'); }
</script>

<div class="signet nuit">
  {#if eteint}
    <button type="button" class="noir-total" aria-label="Rallumer l’écran" onclick={() => (eteint = false)}><span>{temps}</span></button>
  {:else}
    <header>
      <button type="button" class="discretement" onclick={() => routeur.retour('/priere')} aria-label="Retour">←</button>
      {#if etat === 'cours'}<button type="button" class="discretement" onclick={() => (eteint = true)}>Éteindre</button>{/if}
    </header>

    {#if liste}
      <main class="sujets">
        <h1>Devant lui.</h1>
        <ul>
          {#each attente as s (s.id)}
            <li>
              <button type="button" class="sujet" aria-pressed={s.porte.includes(jour)} onclick={() => ecrireSujet(basculerPorte(s, jour))}>
                <span>{s.texte}</span><span aria-hidden="true">{s.porte.includes(jour) ? '✓' : ''}</span>
              </button>
            </li>
          {:else}
            <li class="vide">Aucun sujet en attente.</li>
          {/each}
        </ul>
        <form onsubmit={ajouter}><input class="champ" aria-label="Nouveau sujet de prière" placeholder="Nouveau sujet" enterkeyhint="done" bind:value={texte} /></form>
        {#if proches.length}
          <p class="etat titre-proches">Pour eux</p>
          <ul>
            {#each proches as p (p.id)}
              <li>
                <button type="button" class="sujet" aria-pressed={p.porte.includes(jour)} onclick={() => ecrirePersonne(basculerPorte(p, jour))}>
                  <span>{p.nom}{#if p.pour}<small>{p.pour}</small>{/if}</span><span aria-hidden="true">{p.porte.includes(jour) ? '✓' : ''}</span>
                </button>
              </li>
            {/each}
          </ul>
        {/if}
      </main>
    {:else}
      <main class="centre">
        {#if etat === 'repos'}
          <p class="etat">Le chrono est arrêté.</p>
        {:else}
          <p class="etat">{etat === 'cours' ? 'Tu es en prière' : 'Temps arrêté'}</p>
          <p class="chrono" role="timer" aria-label={duree(secondesChrono())}>{temps}</p>
        {/if}
        <blockquote><p>{texteDe(ISOLES.chrono)}</p><cite>{refAffichee(ISOLES.chrono)}</cite></blockquote>
      </main>
    {/if}

    <footer>
      <div class="liens">
        <button type="button" class="discretement" aria-pressed={liste} onclick={() => (liste = !liste)}>{liste ? `Revenir au chrono · ${temps}` : `Mes sujets (${attente.length})`}</button>
        <a class="discretement" href={ui.dernier}>Être guidé</a>
      </div>
      {#if etat === 'repos'}
        <button type="button" class="amen" onclick={() => commencer('/priere/temps')}>Commencer</button>
      {:else}
        <button type="button" class="amen" onclick={arreter}>Amen</button>
      {/if}
    </footer>
  {/if}
</div>

<style>
  /* Toujours sombre, même en mode jour : on prie souvent dans le noir. */
  .nuit { --papier: #000; --encre: #a9a9a4; --gris: #6f6f6c; --trait: #1f1f21; --carte-papier: #0c0c0d; color-scheme: dark; background: #000; height: 100dvh; display: flex; flex-direction: column; padding: calc(var(--haut-sûr) + 8px) 20px calc(var(--bas-sûr) + 14px); }
  header { display: flex; justify-content: space-between; }
  .discretement { min-width: 44px; min-height: 44px; display: flex; align-items: center; justify-content: center; background: none; border: 0; color: var(--gris); font-size: 15px; text-decoration: none; }
  header .discretement:first-child { font-size: 22px; justify-content: flex-start; }
  main { flex: 1; min-height: 0; overflow-y: auto; }
  .centre { display: flex; flex-direction: column; justify-content: safe center; align-items: center; text-align: center; }
  .etat { margin: 0; font-size: 13px; letter-spacing: 0.09em; text-transform: uppercase; color: var(--gris); }
  .chrono { margin: 8px 0 36px; font-family: var(--serif); font-size: 84px; line-height: 1; font-weight: 300; font-variant-numeric: tabular-nums; color: var(--encre); }
  blockquote { margin: 0; max-width: 320px; font-family: var(--serif); font-size: 19px; line-height: 1.5; color: var(--gris); }
  blockquote p { margin: 0; }
  cite { display: block; margin-top: 6px; font-style: normal; font-family: var(--sans); font-size: 12px; }
  h1 { margin: 8px 0 12px; font-size: 32px; }
  ul { list-style: none; margin: 0 0 12px; padding: 0; }
  li { border-bottom: 1px solid var(--trait); }
  .sujet { width: 100%; min-height: 56px; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 0; background: none; border: 0; text-align: left; font-family: var(--serif); font-size: 21px; line-height: 1.35; color: var(--encre); overflow-wrap: anywhere; }
  .sujet[aria-pressed='true'] { color: var(--gris); }
  .vide { padding: 14px 0; color: var(--gris); }
  small { display: block; font-family: var(--sans); font-size: 13px; color: var(--gris); }
  .titre-proches { margin: 22px 0 4px; }
  footer { flex: none; }
  .liens { display: flex; justify-content: space-between; }
  .amen { width: 100%; min-height: 56px; margin-top: 6px; border-radius: 16px; border: 1px solid #3a3a3d; background: none; color: var(--encre); font-size: 17px; font-weight: 600; }
  .noir-total { flex: 1; width: 100%; display: flex; align-items: flex-end; justify-content: center; background: #000; border: 0; }
  .noir-total:active { transform: none; }
  .noir-total span { margin-bottom: 40px; font-size: 14px; color: #3c3c3e; font-variant-numeric: tabular-nums; }
</style>
