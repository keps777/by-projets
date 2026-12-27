<script lang="ts">
  // Avec qui je bâtis : une carte par personne, chacune avec son pont et son icône (spec §36).
  import { moisDe } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { nomDe, pierresDuMois, pluriel } from '../logique.ts';
  import { ajouterPersonne, personnes, pierresDe } from '../magasin.ts';

  const mois = $derived(moisDe(aujourdhui()));
  const liste = $derived(personnes());
  let ajout = $state(false), valeur = $state('');

  function ajouter(e: Event) {
    e.preventDefault();
    if (!valeur.trim()) return;
    const id = ajouterPersonne(valeur);
    ajout = false; valeur = '';
    routeur.aller(`/batir/p/${id}`);
  }
</script>

<Coque relief surtitre="Bâtir" titre="Moi et qui ?" action={{ label: 'Ajouter une personne', onclick: () => (ajout = true) }}>
  {#each liste as p (p.id)}
    <a class="epaisse ligne-carte" href={`/batir/p/${p.id}`}>
      <span class="corps"><strong>Moi & {nomDe(p.prenom)}</strong><small>{pluriel(pierresDuMois(pierresDe(p.id), mois).length, 'pierre')} ce mois</small></span>
      <span class="droite">→</span>
    </a>
  {:else}
    <p class="discret vide-ligne">Ajoute la personne avec qui tu veux bâtir. Chacune aura son icône « Moi & … » sur ton écran d’accueil.</p>
  {/each}
</Coque>

<Volet ouvert={ajout} onfermer={() => (ajout = false)} label="Une personne">
  <form class="form" onsubmit={ajouter}>
    <h2>Une personne</h2>
    <label>Son prénom<input class="champ" bind:value={valeur} maxlength="30" autocomplete="off" autocapitalize="words" required /></label>
    <button type="submit" class="valider">Ajouter</button>
  </form>
</Volet>
