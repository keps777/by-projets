<script lang="ts">
  // Avec qui je bâtis : une carte par personne, chacune avec son pont et son icône (spec §36).
  import { moisDe } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { nomsDe, pierresDuMois, pluriel, titreDe } from '../logique.ts';
  import { ajouterPersonne, PARENTS, personnes, pierresDe, TITRE_PARENTS } from '../magasin.ts';
  import { resume } from '../parents.ts';
  import { familleDesParents } from '../parents-depot.ts';
  import { GENRES, genreDit } from '../liens.ts';
  import type { Genre } from '../modele.ts';

  const mois = $derived(moisDe(aujourdhui()));
  const liste = $derived(personnes());
  let ajout = $state(false), valeur = $state(''), lien = $state<Genre | undefined>();

  function ajouter(e: Event) {
    e.preventDefault();
    const noms = nomsDe(valeur, liste.map((p) => p.prenom));
    if (!noms.length) return;
    const ids = noms.map((n) => ajouterPersonne(n, lien));
    ajout = false; valeur = ''; lien = undefined;
    // Un seul nom : on entre dans la relation ; plusieurs : on reste sur la liste.
    if (ids.length === 1) routeur.aller(`/batir/p/${ids[0]}`);
  }
</script>

<Coque relief surtitre="Bâtir" titre="Moi et qui ?" action={{ label: 'Ajouter une personne', onclick: () => (ajout = true) }}>
  <a class="epaisse ligne-carte" href={`/batir/p/${PARENTS}`}>
    <span class="corps"><strong>{TITRE_PARENTS}</strong><small>{resume(familleDesParents())}</small></span>
    <span class="droite">→</span>
  </a>
  {#each liste as p (p.id)}
    <a class="epaisse ligne-carte" href={`/batir/p/${p.id}`}>
      <span class="corps"><strong>{titreDe(p.prenom)}</strong><small>{p.genre ? `${genreDit(p.genre)} · ` : ''}{pluriel(pierresDuMois(pierresDe(p.id), mois).length, 'pierre')} ce mois</small></span>
      <span class="droite">→</span>
    </a>
  {:else}
    <p class="discret vide-ligne">Ajoute la personne avec qui tu veux bâtir. Chacune aura son icône « … et Moi » sur ton écran d’accueil.</p>
  {/each}
</Coque>

<Volet ouvert={ajout} onfermer={() => (ajout = false)} label="Une personne">
  <form class="form" onsubmit={ajouter}>
    <h2>Une personne</h2>
    <label>Son nom (un par ligne pour en ajouter plusieurs)<textarea class="champ" rows="4" bind:value={valeur} maxlength="600" autocomplete="off" autocapitalize="words" required></textarea></label>
    <div class="puces" role="group" aria-label="Quel lien ?">
      <button type="button" class="puce" aria-pressed={!lien} onclick={() => (lien = undefined)}>Sans préciser</button>
      {#each GENRES as g (g.id)}<button type="button" class="puce" aria-pressed={lien === g.id} onclick={() => (lien = g.id)}>{g.nom}</button>{/each}
    </div>
    <button type="submit" class="valider">Ajouter</button>
  </form>
</Volet>
