<script lang="ts">
  // Un papier : sa carte, le temps restant, les repères, l'historique.
  import Coque from '../../commun/Coque.svelte';
  import Historique from './Historique.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ecartJours } from '@core/dates.ts';
  import { jourCourt, jourLong } from '../dates.ts';
  import { papier, supprimer } from '../depot.ts';
  import { dateALancer, etatDe, jours, partDeLAnnee, reperes } from '../logique.ts';
  import { typeDe } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const auj = $derived(aujourdhui());
  const p = $derived(papier(id));
  const etat = $derived(p ? etatDe(p, auj) : 'sans');
  const reste = $derived(p?.echeance ? ecartJours(auj, p.echeance) : 0);
  let aSupprimer = $state(false);

  function effacer(): void {
    supprimer(id);
    routeur.aller('/papiers/tous', true);
  }
</script>

<Coque titre={p?.nom ?? 'Papier introuvable'} surtitre={p ? typeDe(p).famille : ''} retour="/papiers/tous" onglets={onglets('tous')}
  action={p ? { label: p.echeance ? 'Renouveler' : 'Chemin de renouvellement', onclick: () => routeur.aller(`/papiers/chemin/${id}`) } : null}>
  {#if !p}
    <p class="discret">Ce papier n’existe plus.</p>
  {:else}
    <div class="carte encre grande">
      <span class="type">{typeDe(p).nom}</span>
      {#if p.titulaire}<span class="titulaire">{p.titulaire}</span>{/if}
      <span class="original"><span>Original</span><strong>{p.original || 'Endroit non noté'}</strong></span>
      <span class="bas">{#if p.echeance}<span>{etat === 'expire' ? 'Expiré le' : 'Expire le'}</span><strong>{jourLong(p.echeance)}</strong>{:else}<span>Validité</span><strong>Sans échéance</strong>{/if}</span>
    </div>

    {#if p.echeance}
      <div class="restant">
        <span class="nombre">{Math.abs(reste)} {jours(Math.abs(reste))}</span>
        <span class="discret">{etat === 'expire' ? 'depuis l’expiration' : 'de validité restante'}</span>
      </div>
      <div class="jauge" aria-hidden="true">
        <span style:width="{partDeLAnnee(p.echeance, auj) * 100}%"></span>
        <i style:left="calc({partDeLAnnee(p.echeance, auj) * 100}% - 9px)"></i>
      </div>
      <p class="discret lancer">{etat === 'avenir' ? `À lancer le ${jourLong(dateALancer(p)!)}.` : 'C’est le moment de renouveler.'}</p>

      <div class="carte">
        <p class="entete"><strong>Mes repères</strong><span class="discret">avant l’échéance</span></p>
        <ol class="reperes">
          {#each reperes(p.echeance, auj) as r (r.mois)}
            <li class:atteint={r.atteint}>
              <span class="rond" aria-hidden="true">{r.atteint ? '✓' : ''}</span>
              <strong>{jourCourt(r.jour)}</strong>
              <span class="discret">{r.mois} mois{r.atteint ? ', passé' : ''}</span>
            </li>
          {/each}
        </ol>
        <p class="discret note">Pas encore de notification sur le téléphone.</p>
      </div>
    {/if}

    <Historique papier={p} />

    <div class="actions fin">
      <a class="lien" href="/papiers/modifier/{id}">Corriger la fiche</a>
      {#if aSupprimer}
        <span class="discret">Supprimer « {p.nom} » et son historique ?</span>
        <button type="button" class="lien" onclick={effacer}>Oui, supprimer</button>
        <button type="button" class="lien gris" onclick={() => (aSupprimer = false)}>Garder</button>
      {:else}
        <button type="button" class="lien gris" onclick={() => (aSupprimer = true)}>Supprimer ce papier</button>
      {/if}
    </div>
  {/if}
</Coque>

<style>
  .grande { min-height: 220px; display: flex; flex-direction: column; justify-content: space-between; gap: 14px; padding: 20px 24px; }
  .type { font-size: 13px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; }
  .titulaire { font-family: var(--serif); font-size: 24px; overflow-wrap: anywhere; }
  .original { display: flex; flex-direction: column; gap: 4px; font-size: 12px; }
  .original strong { font-size: 18px; font-weight: 600; overflow-wrap: anywhere; }
  .bas { display: flex; justify-content: space-between; gap: 12px; padding-top: 12px; border-top: 1px solid var(--gris); font-size: 14px; }
  .restant { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin-top: 24px; }
  .nombre { font-family: var(--serif); font-weight: 500; font-size: 34px; }
  .jauge { position: relative; height: 8px; margin-top: 10px; border-radius: 4px; background: var(--trait); }
  .jauge span { display: block; height: 8px; border-radius: 4px; background: var(--encre); }
  .jauge i { position: absolute; top: -5px; width: 18px; height: 18px; border-radius: 9px; background: var(--rouge); }
  .lancer { margin: 12px 0 18px; }
  .entete { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 14px; font-size: 15px; }
  .reperes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 0; padding: 0; list-style: none; }
  .reperes li { display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 14px; }
  .reperes .discret { font-size: 12px; }
  .rond { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; box-sizing: border-box; border-radius: 17px; border: 2px solid var(--gris); font-weight: 700; }
  .atteint .rond { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .note { margin: 12px 0 0; font-size: 12px; text-align: center; }
  .fin { margin-top: 28px; }
  a.lien { display: flex; align-items: center; }
</style>
