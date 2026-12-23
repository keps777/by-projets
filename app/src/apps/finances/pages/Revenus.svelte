<script lang="ts">
  // Autre revenu et corrections : l'argent qui arrive en plus, et ce qu'on déplace d'une enveloppe à l'autre.
  import Coque from '../../commun/Coque.svelte';
  import Montant from '../composants/Montant.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { ecrireRevenu, ecrireVirement, nouveau, supprimerRevenu, supprimerVirement } from '../depot.ts';
  import { annulation, vue } from '../etat.svelte.ts';
  import { auDollar, dollars, libelleSur, lireMontant, REFUS_NUMERO } from '../logique/argent.ts';
  import { dateLongue } from '../logique/dates.ts';
  import { dimeDe } from '../logique/repartition.ts';
  import { onglets } from '../onglets.ts';

  const t = $derived(vue.tout);
  const pct = $derived(t.reglages?.dimePct ?? 10);
  const noms = $derived(new Map([...t.enveloppes, ...t.objectifs].map((x) => [x.id, x.nom])));

  let montant = $state('');
  let libelle = $state('');
  let jour = $state(vue.jour);
  let vers = $state('');
  let dimer = $state(true);
  let erreur = $state('');
  let somme = $state('');
  let de = $state('');
  let a = $state('');
  let erreurV = $state('');

  function revenu(e: SubmitEvent) {
    e.preventDefault();
    const cents = lireMontant(montant);
    if (!cents) { erreur = 'Écris un montant.'; return; }
    if (!libelleSur(libelle)) { erreur = REFUS_NUMERO; return; }
    const id = nouveau();
    const env = t.enveloppes.some((x) => x.id === vers) ? vers : null, objectif = t.objectifs.some((x) => x.id === vers) ? vers : null;
    ecrireRevenu({ id, jour: jour || vue.jour, cents, libelle: libelle.trim(), env, objectif, dime: dimer ? dimeDe(cents, pct) : 0 });
    annulation.proposer(`Revenu noté : ${dollars(cents)}`, () => supprimerRevenu(id));
    montant = ''; libelle = ''; erreur = '';
  }
  function deplacer(e: SubmitEvent) {
    e.preventDefault();
    const cents = lireMontant(somme);
    const source = vue.bilan.poches.find((p) => p.id === de);
    if (!de || !a || de === a) { erreurV = 'Choisis deux enveloppes différentes.'; return; }
    if (!cents) { erreurV = 'Écris un montant.'; return; }
    if (!source || cents > source.reste) { erreurV = `Il ne reste que ${dollars(Math.max(0, source?.reste ?? 0))} dans « ${source?.nom} ».`; return; }
    const id = nouveau();
    ecrireVirement({ id, paie: vue.periode.debut, jour: vue.jour, de, vers: a, cents });
    annulation.proposer(`Déplacé : ${dollars(cents)}`, () => supprimerVirement(id));
    somme = ''; erreurV = '';
  }
</script>

<Coque titre="En plus et à corriger." surtitre="Revenus et enveloppes" retour="/finances" onglets={onglets('jour')}>
  <h2 class="titre-bloc">Autre revenu</h2>
  <form onsubmit={revenu}>
    <Montant libelle="Montant reçu" bind:valeur={montant} />
    <label class="bloc"><span>D’où ? (facultatif)</span><input class="champ" bind:value={libelle} maxlength="60" /></label>
    <label class="bloc"><span>Jour</span><input class="champ" type="date" max={vue.jour} bind:value={jour} /></label>
    <div class="choix" role="group" aria-label="Où va cet argent">
      <button type="button" class="puce" aria-pressed={vers === ''} onclick={() => (vers = '')}>Non affecté</button>
      {#each [...t.enveloppes, ...t.objectifs] as x (x.id)}<button type="button" class="puce" aria-pressed={vers === x.id} onclick={() => (vers = x.id)}>{x.nom}</button>{/each}
    </div>
    <label class="coche"><input type="checkbox" bind:checked={dimer} /> Compter la dîme dessus ({String(pct).replace('.', ',')} %)</label>
    {#if erreur}<p class="alerte" role="alert">{erreur}</p>{/if}
    <button type="submit" class="puce">Noter le revenu</button>
  </form>

  {#if t.enveloppes.length > 1}
    <h2 class="titre-bloc">Déplacer entre enveloppes</h2>
    <p class="vide">Pour cette période seulement, jusqu’au {dateLongue(vue.periode.fin)}.</p>
    <form onsubmit={deplacer}>
      <div class="choix" role="group" aria-label="De">
        {#each vue.bilan.poches as p (p.id)}<button type="button" class="puce" aria-pressed={de === p.id} onclick={() => (de = p.id)}>De {p.nom} · {dollars(auDollar(p.reste))}</button>{/each}
      </div>
      <div class="choix" role="group" aria-label="Vers">
        {#each t.enveloppes as x (x.id)}<button type="button" class="puce" aria-pressed={a === x.id} onclick={() => (a = x.id)}>Vers {x.nom}</button>{/each}
      </div>
      <Montant libelle="Montant à déplacer" bind:valeur={somme} />
      {#if erreurV}<p class="alerte" role="alert">{erreurV}</p>{/if}
      <button type="submit" class="puce">Déplacer</button>
    </form>
  {/if}

  {#if t.revenus.length || t.virements.length}
    <h2 class="titre-bloc">Notés</h2>
    {#each t.revenus.slice(0, 20) as r (r.id)}
      <div class="carte ligne">
        <span class="grand"><b>{r.libelle || 'Autre revenu'}</b><span class="petit">{dateLongue(r.jour)} · {noms.get(r.env ?? r.objectif ?? '') ?? 'non affecté'}</span></span>
        <span class="somme">{dollars(r.cents)}</span>
        <Supprimer libelle="✕" onconfirme={() => supprimerRevenu(r.id)} />
      </div>
    {/each}
    {#each t.virements.slice(0, 10) as v (v.id)}
      <div class="carte ligne">
        <span class="grand"><b>{noms.get(v.de)} → {noms.get(v.vers)}</b><span class="petit">{dateLongue(v.jour)}</span></span>
        <span class="somme">{dollars(v.cents)}</span>
        <Supprimer libelle="✕" onconfirme={() => supprimerVirement(v.id)} />
      </div>
    {/each}
  {/if}
</Coque>
