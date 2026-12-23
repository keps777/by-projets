<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { heure, moisCourt, nomMois, quantieme } from '../dates.ts';
  import { projets } from '../depot.ts';
  import { mots } from '../depot-mots.ts';
  import { chercher } from '../textes.ts';
  import { GENRES, type Mot } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  let requete = $state('');
  const tous = $derived(mots());
  const intentions = $derived(new Map(projets().map((p) => [p.id, p.intention])));
  const trouves = $derived(chercher(tous, requete, intentions));
  const dernier = $derived(trouves[0]);
  const genre = (m: Mot) => GENRES.find((g) => g.id === m.genre)!.nom;
  const pied = (m: Mot) => [genre(m), m.projetId ? intentions.get(m.projetId) : undefined].filter(Boolean).join(' · ');
</script>

<Coque titre="Ce que tu as reçu" surtitre="Cahier" onglets={onglets('cahier')} action={{ label: 'Écrire', onclick: () => routeur.aller('/jeuner/ecrire') }}>
  {#if tous.length >= 4}
    <input type="search" class="champ recherche" aria-label="Chercher dans le cahier" placeholder="Chercher un mot, une intention…" bind:value={requete} />
  {/if}
  {#if dernier}
    <div class="paquet">
      <span class="dos un" aria-hidden="true"></span><span class="dos deux" aria-hidden="true"></span>
      <a class="feuille" href="/jeuner/ecrire/{dernier.id}">
        <span class="quand"><b>{quantieme(dernier.jour)}</b><span>{nomMois(dernier.jour)}<br />{heure(dernier.minutes)}</span></span>
        <span class="texte">{dernier.texte}</span>
        <span class="pied">{pied(dernier)}</span>
      </a>
    </div>
    <div class="pile">
      {#each trouves.slice(1) as m (m.id)}
        <a class="carte ligne" href="/jeuner/ecrire/{m.id}">
          <span class="date"><b>{quantieme(m.jour)}</b><small>{moisCourt(m.jour)}</small></span>
          <span class="corps"><span class="titre-carte extrait">{m.texte}</span><span class="sous">{pied(m)}</span></span>
        </a>
      {/each}
    </div>
  {:else if tous.length}
    <p class="discret">Rien ne correspond à « {requete.trim()} ».</p>
  {:else}
    <p class="discret">Ton cahier est vide. Écris ce que tu demandes, ce que tu reçois et ce pour quoi tu dis merci.</p>
  {/if}
</Coque>

<style>
  .recherche { margin-bottom: 14px; }
  .paquet { position: relative; padding-top: 30px; margin-bottom: 18px; }
  .dos { position: absolute; height: 80px; border-radius: 16px; border: 1px solid var(--trait); background: var(--carte-papier); }
  .dos.un { left: 28px; right: 28px; top: 0; }
  .dos.deux { left: 14px; right: 14px; top: 15px; background: var(--cadre); border-color: var(--gris); }
  .feuille { position: relative; display: flex; flex-direction: column; min-height: 300px; padding: 26px 26px 22px; border-radius: 16px; background: var(--encre); color: var(--papier); text-decoration: none; }
  .feuille:hover { color: var(--papier); }
  .quand { display: flex; align-items: baseline; gap: 12px; font-size: 14px; font-weight: 600; line-height: 1.4; }
  .quand b { font-family: var(--serif); font-weight: 500; font-size: 76px; line-height: 0.9; }
  .texte { flex: 1; margin: 30px 0 20px; font-family: var(--serif); font-size: 30px; line-height: 1.3; white-space: pre-line; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 8; line-clamp: 8; -webkit-box-orient: vertical; overflow: hidden; }
  .pied { border-top: 1px solid var(--papier); padding-top: 14px; font-size: 13px; font-weight: 600; }
  .date { width: 44px; flex: none; text-align: center; }
  .date b { display: block; font-family: var(--serif); font-weight: 500; font-size: 26px; line-height: 1; }
  .date small { font-size: 12px; color: var(--gris); }
  .extrait { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
