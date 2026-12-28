<script lang="ts">
  // Les étudiants rencontrés, filtrés par étape.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { initiale, nomDuJour, nomEtape, parEcheance } from '../logique.ts';
  import { ETAPES, type Etape } from '../modele.ts';
  import { personnes } from '../depot.ts';
  import { BASE, onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const toutes = $derived(parEcheance(personnes()));
  let filtre = $state<Etape | null>(null);
  const liste = $derived(filtre ? toutes.filter((p) => p.v.etape === filtre) : toutes);
</script>

<Coque relief titre="Personnes" surtitre="{toutes.length} {toutes.length > 1 ? 'étudiants' : 'étudiant'}" onglets={onglets('personnes')}
  action={{ label: 'Ajouter une personne', onclick: () => routeur.aller(`${BASE}/nouveau`) }}>
  {#if toutes.length}
    <div class="wl-puces filtres" role="group" aria-label="Filtrer par étape">
      <button type="button" class="puce" aria-pressed={!filtre} onclick={() => (filtre = null)}>Tous</button>
      {#each ETAPES as e (e.cle)}
        <button type="button" class="puce" aria-pressed={filtre === e.cle} onclick={() => (filtre = filtre === e.cle ? null : e.cle)}>{e.nom} · {toutes.filter((p) => p.v.etape === e.cle).length}</button>
      {/each}
    </div>
    {#each liste as p (p.id)}
      <a class="epaisse ligne-carte" href="{BASE}/personne/{p.id}">
        <span class="pastille" class:fort={p.v.etape === 'cru'}>{initiale(p.v.prenom)}</span>
        <span class="corps"><strong>{p.v.prenom}</strong><small>{nomEtape(p.v.etape)} · {p.v.suite?.texte ?? 'pas de prochain pas'}</small></span>
        {#if p.v.suite?.jour}<span class="droite">{nomDuJour(p.v.suite.jour, auj)}</span>{/if}
      </a>
    {:else}
      <p class="wl-vide">Personne à cette étape pour le moment.</p>
    {/each}
  {:else}
    <p class="wl-vide">Personne pour l’instant. Après ta prochaine rencontre, garde un prénom et ton prochain pas.</p>
  {/if}
  <p class="wl-note">Prénom, étape, prochain pas : rien de sensible.</p>
</Coque>

<style>
  .filtres { margin-bottom: 20px; }
  .droite { flex: none; font-size: 14px; font-weight: 600; }
</style>
