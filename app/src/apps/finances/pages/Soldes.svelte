<script lang="ts">
  // Le relevé du jour : solde courant et dettes, à la main.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Montant from '../composants/Montant.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { ecrireSolde, nouveau, supprimerSolde } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { champ, libelleSur, lireMontant, REFUS_NUMERO } from '../logique/argent.ts';
  import { dateLongue } from '../logique/dates.ts';

  const dernier = vue.tout.soldes.at(-1);
  let courant = $state(champ(dernier?.courant ?? 0));
  let dettes = $state((dernier?.dettes ?? []).map((d) => ({ id: d.id, nom: d.nom, montant: champ(d.cents), avant: d.avant ?? '' })));
  let erreur = $state('');

  function garder() {
    const c = courant.trim() ? lireMontant(courant) : 0;
    const remplies = dettes.filter((d) => d.nom.trim() || d.montant.trim());
    if (c === null) erreur = 'Le solde courant n’est pas un montant.';
    else if (remplies.some((d) => !d.nom.trim() || lireMontant(d.montant) === null)) erreur = 'Chaque dette a un nom et un montant.';
    else if (remplies.some((d) => !libelleSur(d.nom))) erreur = REFUS_NUMERO;
    else {
      ecrireSolde({ jour: vue.jour, courant: c, objectifs: vue.objectifs.reduce((t, o) => t + o.mis, 0), dettes: remplies.map((d) => ({ id: d.id, nom: d.nom.trim(), cents: lireMontant(d.montant)!, avant: d.avant || null })) });
      routeur.retour('/finances/etat');
    }
  }
</script>

<Coque titre="Mes soldes" surtitre="Mon état" retour="/finances/etat" action={{ label: 'Enregistrer mes soldes', onclick: garder }}>
  <p class="vide">Des montants seulement : aucun numéro de compte ni de carte.</p>
  <Montant libelle="Solde courant (ce qui n’est pas dans un objectif)" bind:valeur={courant} />
  <h2 class="titre-bloc">Ce que je dois</h2>
  {#each dettes as d, i (d.id)}
    <div class="carte">
      <label class="bloc"><span>Nom de la dette</span><input class="champ" bind:value={d.nom} maxlength="40" /></label>
      <Montant libelle="Reste à payer" bind:valeur={d.montant} />
      <label class="bloc"><span>À payer avant (facultatif)</span><input class="champ" type="date" bind:value={d.avant} /></label>
      <button type="button" class="lien gris" onclick={() => dettes.splice(i, 1)}>Retirer cette dette</button>
    </div>
  {/each}
  <button type="button" class="puce" onclick={() => dettes.push({ id: nouveau(), nom: '', montant: '', avant: '' })}>+ Ajouter une dette</button>
  {#if erreur}<p class="alerte" role="alert">{erreur}</p>{/if}
  {#if vue.tout.soldes.length}
    <h2 class="titre-bloc">Relevés</h2>
    {#each [...vue.tout.soldes].reverse().slice(0, 6) as s (s.jour)}
      <div class="ligne"><span class="grand">{dateLongue(s.jour)} {s.jour.slice(0, 4)}</span><Supprimer libelle="Supprimer" onconfirme={() => supprimerSolde(s.jour)} /></div>
    {/each}
  {/if}
</Coque>
