<script lang="ts">
  // Qu'as-tu reçu ? Une page du cahier, neuve ou à corriger ; après une prière, le temps passé ensemble.
  import { untrack } from 'svelte';
  import Coque from '../../commun/Coque.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui, maintenantLocal } from '../../../data/temps.svelte.ts';
  import { corrigerTemps, ecrirePage, ecrireSujet, noterTemps, nouvellePage, pages, retirerPage, seance, sujets } from '../magasin.svelte.ts';
  import { numeroter } from '../cahier.ts';
  import { jourBref, heureLue } from '../projets.ts';
  import { GENRES, type Genre } from '../modele.ts';

  let { id }: { id?: string } = $props();
  const page = $derived(id ? numeroter(pages()).find((p) => p.id === id) : undefined);
  const s = $derived.by(() => { const x = routeur.params.get('seance'); return x ? seance(x) : null; });
  const numero = $derived(page?.n ?? pages().length + 1);

  let genre = $state<Genre>('parole'), texte = $state(''), sujet = $state(''), minutes = $state(''), corrige = $state(false);
  // Au premier passage (ou quand la page arrive du serveur), on remplit les champs.
  const cle = $derived(page?.id);
  $effect(() => {
    const pret = cle;
    untrack(() => { if (pret && page) { genre = page.genre; texte = page.texte; sujet = page.sujet ?? ''; } });
  });

  // Les sujets de la prière d'abord, puis les autres sujets ouverts, et celui déjà choisi.
  const choix = $derived(sujets().filter((x) => !x.exauce || x.id === sujet)
    .sort((a, b) => Number(!!s?.sujets.includes(b.id)) - Number(!!s?.sujets.includes(a.id))));
  const duree = $derived(s ? Math.max(1, Math.round(s.secondes / 60)) : 0);

  function corriger() {
    const m = Number(minutes.replace(',', '.'));
    if (s && m > 0) corrigerTemps(s, Math.round(m * 60));
    corrige = false;
  }

  function garder() {
    const t = texte.trim();
    if (!t) return;
    const lie = sujet || undefined;
    ecrirePage(page ? { id: page.id, jour: page.jour, heure: page.heure, genre, texte: t, sujet: lie } : nouvellePage({ genre, texte: t, sujet: lie }));
    // Une réponse liée à un sujet : il est exaucé.
    const x = genre === 'reponse' ? sujets().find((y) => y.id === lie) : undefined;
    if (x) {
      const neuf = !x.exauce;
      ecrireSujet({ ...x, exauce: x.exauce ?? aujourdhui(), reponse: t });
      if (neuf) { routeur.aller(`/ensemble/exauce/${x.id}`, true); return; }
    }
    routeur.aller('/ensemble/cahier', true);
  }
  const quand = $derived(`${jourBref(page?.jour ?? aujourdhui())} · ${heureLue(page?.heure ?? Math.floor(maintenantLocal().minutes))}`);
</script>

<Coque titre="Qu’as-tu reçu ?" surtitre={quand} retour="/ensemble/cahier" action={{ label: 'Garder dans le cahier', onclick: garder, desactive: !texte.trim() }}
  secondaire={s && !page ? { label: 'Rien à noter', onclick: () => routeur.aller('/ensemble', true) } : null}>
  {#if s}
    <div class="carte temps" aria-label="Temps ensemble" role="group">
      {#if corrige}
        <form class="ajout" onsubmit={(e) => { e.preventDefault(); corriger(); }}>
          <input class="champ" aria-label="Minutes" inputmode="numeric" bind:value={minutes} />
          <button type="submit" aria-label="Valider les minutes">✓</button>
        </form>
      {:else}
        <div class="rangee">
          <span class="corps"><strong>{duree} min ensemble</strong><span class="petit">{s.saisie ? 'Notées au point PWO' : 'Pas encore au rapport'}</span></span>
          {#if !s.saisie}<button type="button" class="lien" onclick={() => noterTemps(s)}>Noter le temps</button>{/if}
          <button type="button" class="lien gris" onclick={() => { minutes = String(duree); corrige = true; }}>Corriger</button>
        </div>
      {/if}
      {#if s.secondes >= 4 * 3600}<p class="petit">La prière est peut-être restée ouverte : corrige la durée si besoin.</p>{/if}
    </div>
  {/if}

  <div class="puces genres">{#each GENRES as g (g.id)}<button type="button" class="puce" aria-pressed={genre === g.id} onclick={() => (genre = g.id)}>{g.nom}</button>{/each}</div>

  <div class="feuille">
    <span class="signet-page" aria-hidden="true"></span>
    <span class="rubrique">Page {numero}</span>
    <textarea aria-label="Ta page" placeholder="Ce qu’Il m’a montré…" bind:value={texte}></textarea>
    <span class="petit">Pour dicter : le micro du clavier.</span>
  </div>

  {#if choix.length}
    <span class="rubrique section">Pour</span>
    <div class="puces">{#each choix as x (x.id)}<button type="button" class="puce" aria-pressed={sujet === x.id} onclick={() => (sujet = sujet === x.id ? '' : x.id)}>{x.texte}</button>{/each}</div>
  {/if}
  {#if page}<div class="bas"><Supprimer label="Supprimer cette page" faire={() => { const cible = page!.id; routeur.aller('/ensemble/cahier', true); retirerPage(cible); }} /></div>{/if}
</Coque>

<style>
  .temps { margin-bottom: 14px; }
  .temps p { margin: 4px 0 0; }
  .genres { flex: none; }
  .feuille { position: relative; flex: 1 0 280px; display: flex; flex-direction: column; margin-top: 16px; padding: 18px 20px 12px; background: var(--carte-papier); border: 1px solid var(--trait); border-radius: 16px; box-shadow: 0 6px 0 -1px var(--papier), 0 7px 0 var(--trait); }
  .signet-page { position: absolute; top: 0; right: 24px; width: 18px; height: 52px; background: var(--rouge); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 11px), 0 100%); }
  textarea { flex: 1; width: 100%; margin: 14px 0 8px; padding: 0; border: 0; outline: none; resize: none; background: repeating-linear-gradient(transparent 0 37px, var(--trait) 37px 38px); background-attachment: local; color: var(--encre); font-family: var(--serif); font-size: 23px; line-height: 38px; }
  .bas { display: flex; justify-content: center; margin-top: 10px; }
</style>
