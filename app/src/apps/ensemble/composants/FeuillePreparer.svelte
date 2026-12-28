<script lang="ts">
  // Avant de prier : qui est là, ce qu'on porte, la durée d'un tour.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ajouterPersonne, ajouterSujet, ecrireReglages, personnes, projets, reglages, sujets } from '../magasin.svelte.ts';
  import { commencer, ui } from '../direct.svelte.ts';
  import { aPorter, liste } from '../logique.ts';
  import { jourCourant } from '../projets.ts';
  import { TOURS } from '../modele.ts';
  import type { Element } from '../tours.ts';

  let avec = $state<string[]>([]), coches = $state<string[]>([]), tour = $state(5), prenom = $state(''), sujet = $state('');
  const jour = $derived(aujourdhui());
  const gens = $derived(personnes());
  const nom = (id: string) => gens.find((p) => p.id === id)?.nom;

  const elements = $derived.by((): Element[] => {
    const ouverts = sujets().filter((s) => !s.exauce);
    const tries = aPorter(ouverts, avec, jour);
    const tous = [...tries, ...ouverts.filter((s) => !tries.includes(s))];
    const des = tous.map((s) => ({ cle: `s:${s.id}`, titre: s.texte, point: s.detail ?? liste(s.pour.flatMap((p) => nom(p) ?? [])), sujet: s.id }));
    const chemins = projets().flatMap((p) => (p.type === 'jours' && p.faits.length < p.jours
      ? [{ cle: `p:${p.id}`, titre: p.nom, point: `Jour ${jourCourant(p, jour)} sur ${p.jours}`, projet: p.id }] : []));
    return [...des, ...chemins];
  });

  $effect(() => {
    const p = ui.preparer;
    if (!p) return;
    untrack(() => {
      avec = [...p.avec]; prenom = ''; sujet = ''; tour = reglages().tour;
      const chemins = projets().filter((x) => x.type === 'jours' && x.faits.length < x.jours && !x.faits.includes(jour)).map((x) => `p:${x.id}`);
      const portes = aPorter(sujets(), p.avec, jour).slice(0, 5).map((s) => `s:${s.id}`);
      coches = p.projet ? [`p:${p.projet}`] : [...portes, ...chemins];
    });
  });

  const basculer = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
  function venir(e?: Event) {
    e?.preventDefault();
    const p = ajouterPersonne(prenom);
    if (p) { avec = [...avec, p.id]; prenom = ''; }
  }
  function porter(e?: Event) {
    e?.preventDefault();
    const s = ajouterSujet(sujet, { pour: [] });
    if (s) { coches = [...coches, `s:${s.id}`]; sujet = ''; }
  }
  function partir() {
    venir();
    porter();
    ecrireReglages({ tour });
    // Dans l'ordre des coches : le projet demandé, puis le reste.
    const choisis = coches.flatMap((c) => elements.find((e) => e.cle === c) ?? []);
    const presents = avec.filter((id) => nom(id));
    commencer({ avec: presents, noms: presents.map((id) => nom(id)!), tourMin: tour, elements: choisis });
  }
</script>

<Volet ouvert={!!ui.preparer} onfermer={() => (ui.preparer = null)} label="Préparer la prière">
  <div class="forme">
    <h2 class="serif-titre">On prie ensemble</h2>
    <span class="petit">Qui est là ?</span>
    {#if gens.length}<div class="puces">{#each gens as p (p.id)}<button type="button" class="puce" aria-pressed={avec.includes(p.id)} onclick={() => (avec = basculer(avec, p.id))}>{p.nom}</button>{/each}</div>{/if}
    <form class="ajout" onsubmit={venir}><input class="champ" aria-label="Ajouter un prénom" placeholder="Ajouter un prénom" maxlength="40" bind:value={prenom} /><button type="submit" aria-label="Ajouter cette personne">+</button></form>
    <span class="petit">Ce qu’on porte</span>
    {#if elements.length}
      <ul>
        {#each elements as e (e.cle)}
          <li><button type="button" aria-pressed={coches.includes(e.cle)} onclick={() => (coches = basculer(coches, e.cle))}>
            <i aria-hidden="true">{coches.includes(e.cle) ? '✓' : ''}</i><span class="corps"><strong>{e.titre}</strong>{#if e.point}<span class="petit">{e.point}</span>{/if}</span>
          </button></li>
        {/each}
      </ul>
    {/if}
    <form class="ajout" onsubmit={porter}><input class="champ" aria-label="Ajouter un sujet" placeholder="Ajouter un sujet" maxlength="90" bind:value={sujet} /><button type="submit" aria-label="Porter ce sujet">+</button></form>
    <span class="petit">Un tour dure</span>
    <div class="puces">{#each TOURS as t (t)}<button type="button" class="puce" aria-pressed={tour === t} onclick={() => (tour = t)}>{t ? `${t} min` : 'Sans minuteur'}</button>{/each}</div>
    <button type="button" class="noir" onclick={partir}>Commencer</button>
  </div>
</Volet>

<style>
  ul { list-style: none; margin: 0; padding: 0; }
  li + li { border-top: 1px solid var(--trait); }
  li button { width: 100%; min-height: 52px; display: flex; align-items: center; gap: 12px; padding: 8px 0; background: none; border: 0; text-align: left; color: var(--encre); }
  i { width: 26px; height: 26px; flex: none; border-radius: 13px; border: 1.5px solid var(--moyen); display: flex; align-items: center; justify-content: center; font-style: normal; font-size: 14px; }
  [aria-pressed='true'] i { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  strong { font-weight: 500; }
</style>
