<script lang="ts">
  // Un projet : ses créneaux, le livre à lire maintenant, l'avance ou le retard.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { ajouterSouhait, commencerSouhait, lecture, majProjet, reprendreLivre, retirerProjet, titreDe } from '../depot.ts';
  import { creneauActuel, creneaux, jourCourt } from '../logique.ts';
  import { seance } from '../seance.svelte.ts';
  import { choisirLivre } from '../choix.ts';

  let { id }: { id: string } = $props();
  const auj = $derived(aujourdhui());
  const l = $derived(lecture());
  const projet = $derived(l.projets.find((p) => p.id === id));
  const finis = $derived(new Set(l.livres.filter((b) => b.statut === 'fini').map((b) => b.id)));
  const liste = $derived(projet ? creneaux(projet, (r) => finis.has(r), auj) : []);
  const actuel = $derived(creneauActuel(liste));
  const faits = $derived(liste.filter((c) => c.etat === 'fait').length);
  const retard = $derived(liste.filter((c) => c.etat === 'retard').length);

  let choix = $state<number | null>(null);
  let titre = $state(''), auteur = $state('');
  const pris = $derived(new Set(projet?.livres.filter(Boolean)));
  const candidats = $derived([...l.souhaits, ...l.livres].filter((b) => !pris.has(b.id)));
  function poser(i: number, ref: string | null) {
    if (!projet) return;
    majProjet(projet, { livres: projet.livres.map((r, k) => (k === i ? ref : r)) });
    choix = null; titre = ''; auteur = '';
  }
  function nouveau() {
    if (choix === null || !titre.trim()) return;
    poser(choix, ajouterSouhait({ titre, auteur, total: null, pourquoi: '' }, auj));
  }
  function lire() {
    if (!actuel) return;
    if (!actuel.ref) { choix = actuel.i; return; }
    if (seance.chrono !== 'repos') return routeur.aller('/lire/seance');
    const souhait = l.souhaits.find((b) => b.id === actuel.ref);
    const ref = souhait ? commencerSouhait(souhait) : actuel.ref;
    if (!ref) return;
    if (l.livres.find((b) => b.id === ref)?.statut === 'cote') reprendreLivre(ref);
    if (souhait) dire('Il entre au point CL');
    choisirLivre(ref);
    seance.demarrer(ref);
    routeur.aller('/lire/seance');
  }
  const action = $derived(!projet || !actuel ? null : { label: actuel.ref ? 'Lire ce livre maintenant' : `Choisir le livre ${actuel.i + 1}`, onclick: lire });
  let sur = $state(false);
  function retirer() {
    if (!sur) { sur = true; return; }
    retirerProjet(id);
    routeur.aller('/lire/projets', true);
  }
</script>

<Coque titre={projet?.titre ?? 'Introuvable.'} surtitre="Projet de lecture" retour="/lire/projets" {action}>
  {#if (projet?.titre.length ?? 0) > 16}<span class="titre-long" hidden></span>{/if}
  {#if projet}
    <p class="discret">{faits} sur {projet.livres.length} livres lus{' · '}{#if retard}<span class="tu-es-ici">{retard} en retard</span>.{:else}à l’heure.{/if}{projet.but ? ` ${projet.but}` : ''}</p>
    <div class="filets creneaux">
      {#each liste as c (c.i)}
        <div class="creneau" class:ici={c.i === actuel?.i}>
          <button type="button" class="rang" onclick={() => (choix = c.i)} aria-label="Livre {c.i + 1} : {c.ref ? titreDe(l, c.ref) : 'à choisir'}">
            <span class="gauche">
              <span class="rubrique">{#if c.i === actuel?.i}<span class="point-rouge"></span>{/if}{c.i + 1} · {jourCourt(c.debut)} au {jourCourt(c.fin)}{c.etat === 'fait' ? ' · lu' : c.etat === 'retard' ? ' · en retard' : ''}</span>
              <span class="titre" class:vide={!c.ref} class:lu={c.etat === 'fait'}>{c.ref ? titreDe(l, c.ref) : 'Choisir un livre'}</span>
            </span>
          </button>
          {#if c.ref}<a class="ouvrir" href="/lire/livre/{c.ref}" aria-label="Fiche de {titreDe(l, c.ref)}">→</a>{/if}
        </div>
      {/each}
    </div>
    <button type="button" class="lien gris" onclick={retirer}>{sur ? 'Toucher encore pour supprimer le projet' : 'Supprimer le projet'}</button>
  {/if}

  <Volet ouvert={choix !== null} onfermer={() => (choix = null)} label="Choisir le livre">
    {#if choix !== null && projet}
      <h2>Livre {choix + 1}</h2>
      <div class="champs">
        <label>Un nouveau titre <input class="champ" bind:value={titre} placeholder="Titre" /></label>
        {#if titre.trim()}
          <label>Auteur <input class="champ" bind:value={auteur} placeholder="Facultatif" /></label>
          <button type="button" class="ajouter" onclick={nouveau}>Mettre ce livre</button>
        {/if}
      </div>
      {#if projet.livres[choix]}<button type="button" class="lien" onclick={() => poser(choix!, null)}>Vider cette place</button>{/if}
      {#if candidats.length}
        <p class="rubrique">De mes livres</p>
        <div class="filets">
          {#each candidats as b (b.id)}
            <button type="button" class="rang" onclick={() => poser(choix!, b.id)}><span class="gauche"><span>{b.titre}</span><span class="discret">{b.auteur}{finis.has(b.id) ? ' · déjà lu' : ''}</span></span></button>
          {/each}
        </div>
      {/if}
    {/if}
  </Volet>
</Coque>

<style>
  .creneaux { margin: 14px 0; }
  .creneau { display: flex; align-items: center; }
  .creneau .rang { flex: 1; min-width: 0; }
  .ici .rubrique { color: var(--rouge); }
  .vide { color: var(--gris); font-style: italic; }
  .lu { color: var(--gris); }
  .ouvrir { flex: none; min-width: 44px; min-height: 44px; display: flex; align-items: center; justify-content: flex-end; color: var(--gris); text-decoration: none; }
  .ajouter { min-height: 48px; border-radius: 14px; border: 1px solid var(--encre); background: none; color: var(--encre); font-size: 15px; font-weight: 600; }
</style>
