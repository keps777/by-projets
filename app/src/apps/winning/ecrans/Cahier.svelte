<script lang="ts">
  // Le cahier privé : ceux que tu accompagnes, autour de toi ; cerclés quand c'est pour cette semaine.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { aVoirCetteSemaine, heureLisible, initiale, nomDuJour, parEcheance } from '../logique.ts';
  import { orbite } from '../dessins.ts';
  import { garderPersonne, personnes } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const liste = $derived(parEcheance(personnes()));
  const places = $derived(orbite(liste.length));
  let ouvert = $state(false), prenom = $state(''), suite = $state('');
  function ajouter() {
    const id = garderPersonne(null, { prenom, suite: suite.trim() ? { texte: suite.trim(), jour: null, heure: null } : null, faites: [] });
    ouvert = false; prenom = ''; suite = '';
    routeur.aller(`/winning/personne/${id}`);
  }
</script>

<div class="cahier">
<Coque surtitre="Cahier · privé" titre="Ceux que tu accompagnes" onglets={onglets('cahier')}
  action={{ label: 'Noter une conversation', onclick: () => routeur.aller('/winning/noter') }}>
  <div class="orbite">
    <svg viewBox="0 0 372 372" aria-hidden="true"><circle cx="186" cy="186" r="100" /><circle cx="186" cy="186" r="149" /></svg>
    <p class="centre-orbite"><b>{liste.length}</b><span>{liste.length > 1 ? 'personnes' : 'personne'}</span></p>
    {#each places as pl, i (liste[i].id)}
      <a href="/winning/personne/{liste[i].id}" tabindex="-1" aria-hidden="true" style="left: {pl.x / 3.72}%; top: {pl.y / 3.72}%">
        <span class="rond" class:cercle={aVoirCetteSemaine(liste[i].v, auj)}>{initiale(liste[i].v.prenom)}</span><span class="nom">{liste[i].v.prenom}</span>
      </a>
    {/each}
  </div>
  {#if liste.length}
    <p class="note centre">Cerclé : à voir cette semaine{liste.length > places.length ? ` · ${liste.length - places.length} de plus dans la liste` : ''}</p>
    <div class="pile">
      {#each liste as p (p.id)}
        <a class="carte ligne" href="/winning/personne/{p.id}">
          <span class="rond-liste">{initiale(p.v.prenom)}</span>
          <span class="corps"><b>{p.v.prenom}</b><small>{p.v.suite ? [p.v.suite.texte, p.v.suite.heure ? 'à ' + heureLisible(p.v.suite.heure) : ''].join(' ').trim() : 'Pas encore de prochaine étape'}</small></span>
          <span class="droite">{p.v.suite?.jour ? nomDuJour(p.v.suite.jour, auj) : ''}</span>
        </a>
      {/each}
    </div>
  {:else}
    <p class="vide">Personne pour l’instant. Après ta prochaine conversation, garde un prénom et la prochaine étape.</p>
  {/if}
  <p class="centre"><button type="button" class="lien gris" onclick={() => (ouvert = true)}>Ajouter une personne sans conversation</button></p>
</Coque>
</div>

<Volet ouvert={ouvert} onfermer={() => (ouvert = false)} label="Ajouter une personne">
  <form class="signet wg formulaire volet" onsubmit={(e) => { e.preventDefault(); if (prenom.trim()) ajouter(); }}>
    <h2>Ajouter une personne</h2>
    <label>Prénom seulement<input class="champ" bind:value={prenom} autocomplete="off" maxlength="40" /></label>
    <label>Prochaine étape<input class="champ" bind:value={suite} maxlength="60" placeholder="Facultatif" /></label>
    <button type="submit" class="bouton" disabled={!prenom.trim()}>Ajouter</button>
  </form>
</Volet>

<style>
  .cahier { display: contents; }
  .cahier :global(h1) { font-size: 29px; }
  .orbite { position: relative; width: 100%; max-width: 372px; aspect-ratio: 1; margin: 0 auto 8px; }
  svg { display: block; width: 100%; height: 100%; fill: none; stroke: var(--trait); }
  .centre-orbite { position: absolute; left: 33%; top: 33%; width: 34%; height: 34%; margin: 0; border-radius: 50%; background: var(--encre); color: var(--papier); display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .centre-orbite b { font-family: var(--serif); font-weight: 500; font-size: 34px; line-height: 1; }
  .centre-orbite span { font-size: 12px; margin-top: 4px; }
  .orbite a { position: absolute; transform: translate(-50%, -23px); width: 76px; display: flex; flex-direction: column; align-items: center; gap: 4px; color: var(--encre); }
  .rond { box-sizing: border-box; width: 46px; height: 46px; border-radius: 23px; background: var(--carte-papier); border: 1px solid var(--trait); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 20px; color: var(--gris); }
  .rond.cercle { border: 2px solid var(--encre); color: var(--encre); }
  .nom { font-size: 12px; color: var(--gris); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .rond-liste { flex: none; width: 46px; height: 46px; border-radius: 23px; background: var(--cadre); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 21px; }
  .volet { background: none; }
</style>
