<script lang="ts">
  // L'accueil : l'urgence (estimation des décès), l'objectif du jour, les personnes à voir.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui, horloge, maintenantLocal } from '../../../data/temps.svelte.ts';
  import { anneeDeProjection, decesDepuisMinuit, decesParJour, enMilliers, pointsDuJour } from '../morts.ts';
  import { aAfficherAujourdhui, dateLongue, heureLisible, initiale, nomDuJour } from '../logique.ts';
  import { objectifJour, personnes, reglerObjectif, semences } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const local = $derived(maintenantLocal());
  const annee = $derived(Number(auj.slice(0, 4)));
  const deces = $derived(decesDepuisMinuit(annee, local.minutes * 60 + (Math.floor(horloge.maintenant / 1000) % 60)));
  const points = $derived(pointsDuJour(annee, deces));
  const hm = $derived(`${String(Math.floor(local.minutes / 60)).padStart(2, '0')}:${String(Math.floor(local.minutes % 60)).padStart(2, '0')}`);
  const faites = $derived(semences().filter((s) => s.v.jour === auj).length);
  const objectif = $derived(objectifJour());
  const aVoir = $derived(aAfficherAujourdhui(personnes(), auj));
  const parJour = $derived(Math.round(decesParJour(annee) / 1000) * 1000);
  let regler = $state(false);
</script>

<div class="accueil">
  <Coque surtitre={`${dateLongue(auj)} · ${heureLisible(hm)}`} titre="Morts dans le monde aujourd’hui ¹" onglets={onglets('accueil')}
    action={{ label: 'Je suis avec quelqu’un', onclick: () => routeur.aller('/winning/avec') }}>
    <p class="compteur" data-testid="deces">{enMilliers(deces)}</p>
    <svg class="dessin" viewBox="0 0 392 138" role="img" aria-label="La journée en points : un point pour mille personnes">
      {#each points as p, i (i)}<circle cx={p.x} cy={p.y} class={p.etat} r={p.etat === 'ici' ? 7 : p.etat === 'plein' ? 5 : 4.3} />{/each}
    </svg>
    <div class="axe note"><span>0 h</span><span>1 point = 1 000 personnes</span><span>minuit</span></div>
    <p class="appel serif-titre">Le salut des âmes est la chose la plus critique de l’heure.</p>

    <div class="pile">
      <button type="button" class="carte ligne" onclick={() => (regler = true)}>
        <span class="rond">{objectif}</span>
        <span class="corps"><b>{objectif > 1 ? `Parler à ${objectif} personnes` : 'Parler à une personne'}</b><small>Ton objectif du jour</small></span>
        <span class="droite" data-testid="objectif">{faites} / {objectif}</span>
      </button>
      {#each aVoir as p (p.id)}
        <a class="carte ligne" href="/winning/personne/{p.id}">
          <span class="rond">{initiale(p.v.prenom)}</span>
          <span class="corps"><b>{p.v.prenom}</b><small>{p.v.suite!.texte}</small></span>
          <span class="droite">{p.v.suite!.jour === auj && p.v.suite!.heure ? heureLisible(p.v.suite!.heure) : nomDuJour(p.v.suite!.jour!, auj)}</span>
        </a>
      {/each}
    </div>
    <p class="note source">¹ Estimation d’après l’ONU (World Population Prospects 2024, variante moyenne), année {anneeDeProjection(annee)} : environ {Math.round(decesParJour(annee) / 86400)} décès par seconde, près de {enMilliers(parJour)} par jour.</p>
  </Coque>
</div>

<Volet ouvert={regler} onfermer={() => (regler = false)} label="Objectif du jour">
  <div class="signet wg volet">
    <h2>Objectif du jour</h2>
    <p class="discret">À combien de personnes veux-tu parler chaque jour ?</p>
    <div class="puces">
      {#each [1, 2, 3, 5, 10] as n (n)}<button type="button" class="puce" aria-pressed={objectif === n} onclick={() => { reglerObjectif(n); regler = false; }}>{n}</button>{/each}
    </div>
  </div>
</Volet>

<style>
  .accueil { display: contents; }
  .accueil :global(h1) { font-family: var(--sans); font-size: 15px; font-weight: 400; color: var(--gris); letter-spacing: 0; }
  .accueil :global(header) { margin-bottom: 8px; }
  .compteur { font-family: var(--serif); font-size: clamp(72px, 24vw, 100px); line-height: 1; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; margin: 24px 0 16px; }
  circle.plein { fill: var(--encre); }
  circle.ici { fill: var(--rouge); }
  circle.vide { fill: none; stroke: var(--gris); stroke-width: 1.3; opacity: 0.7; }
  .axe { display: flex; justify-content: space-between; margin-top: 6px; }
  .appel { font-size: 27px; line-height: 1.18; margin: 26px 0 4px; text-wrap: balance; }
  .source { margin-top: 12px; }
  .volet { background: none; display: flex; flex-direction: column; gap: 12px; }
</style>
