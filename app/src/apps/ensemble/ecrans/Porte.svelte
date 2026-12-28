<script lang="ts">
  // Tout ce qu'on porte : les sujets et les personnes.
  import Coque from '../../commun/Coque.svelte';
  import FeuillePersonne from '../composants/FeuillePersonne.svelte';
  import FeuilleSujet from '../composants/FeuilleSujet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { personnes, sujets } from '../magasin.svelte.ts';
  import { initiale, liste, pluriel, repere } from '../logique.ts';
  import { exauces } from '../cahier.ts';
  import { jourCourt } from '../projets.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  const gens = $derived(personnes().sort((a, b) => a.nom.localeCompare(b.nom, 'fr')));
  const ouverts = $derived(sujets().filter((s) => !s.exauce));
  const repondus = $derived(exauces(sujets()));
  const nom = (id: string) => gens.find((p) => p.id === id)?.nom ?? '';
  let personne = $state<string | null>(null), sujet = $state<string | null>(null);
</script>

<Coque titre="Ce qu’on porte" surtitre={`${pluriel(ouverts.length, 'sujet')} · ${pluriel(gens.length, 'personne')}`} retour="/ensemble"
  action={{ label: 'Ajouter un sujet', onclick: () => (sujet = 'nouveau') }} onglets={onglets('aujourdhui')}>
  <h2 class="rubrique section">Sujets</h2>
  <div class="pile">
    {#each ouverts as s (s.id)}
      <button type="button" class="carte rangee" onclick={() => (sujet = s.id)}>
        <span class="corps"><strong>{s.texte}</strong><span class="petit">{[s.detail, liste(s.pour.map(nom))].filter(Boolean).join(' · ') || 'À porter'}</span></span>
        <span class="droite">{repere(s, jour)}</span>
      </button>
    {:else}<p class="discret">Aucun sujet en attente.</p>{/each}
  </div>

  <h2 class="rubrique section">Personnes</h2>
  <div class="pile">
    {#each gens as p (p.id)}
      <a class="carte rangee" href="/ensemble/personne/{p.id}">
        <span class="pastille" aria-hidden="true">{initiale(p.nom)}</span>
        <span class="corps"><strong>{p.nom}</strong></span><span aria-hidden="true">›</span>
      </a>
    {/each}
    <button type="button" class="second" onclick={() => (personne = 'nouveau')}>Ajouter quelqu’un</button>
  </div>

  {#if repondus.length}
    <h2 class="rubrique section">Exaucés</h2>
    <div class="pile">
      {#each repondus as s (s.id)}
        <a class="carte rangee" href="/ensemble/exauce/{s.id}"><span class="corps"><strong>{s.texte}</strong></span><span class="droite">{jourCourt(s.exauce!)}</span></a>
      {/each}
    </div>
  {/if}

  <FeuillePersonne id={personne} fermer={() => (personne = null)} />
  <FeuilleSujet id={sujet} fermer={() => (sujet = null)} />
</Coque>

<style>
  p { margin: 0; }
  h2 { font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; }
  h2:first-child { margin-top: 0; }
</style>
