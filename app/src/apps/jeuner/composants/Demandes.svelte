<script lang="ts">
  // Les demandes d'une intention : ajouter, corriger, noter la réponse, retirer.
  import { jourMois } from '../dates.ts';
  import { ajouterDemande, corrigerDemande, repondre, retirerDemande } from '../depot-demandes.ts';
  import type { Projet } from '../modele.ts';

  let { projet, jour, ajout = true }: { projet: Projet; jour: string; ajout?: boolean } = $props();

  let nouvelle = $state('');
  let ouverte = $state<string | null>(null);
  let texte = $state('');
  let mot = $state('');

  const liste = $derived(projet.demandes ?? []);

  function ouvrir(id: string, t: string) {
    ouverte = ouverte === id ? null : id;
    texte = t; mot = '';
  }
  function ajouter(e: SubmitEvent) {
    e.preventDefault();
    ajouterDemande(projet.id, nouvelle);
    nouvelle = '';
  }
  function noter(id: string) {
    corrigerDemande(projet.id, id, texte);
    repondre(projet.id, id, { jour, mot: mot.trim() });
    ouverte = null;
  }
</script>

<section class="carte" aria-label="Mes demandes">
  <span class="titre-carte">Mes demandes</span>
  {#if !liste.length}<span class="sous">{ajout ? 'Écris des sujets précis. Tu noteras la réponse quand elle viendra.' : 'Aucun sujet précis pour ce jeûne.'}</span>{/if}
  <ul>
    {#each liste as d (d.id)}
      <li>
        <button type="button" class="demande" aria-expanded={ouverte === d.id} onclick={() => ouvrir(d.id, d.texte)}>
          <span class="coche" class:faite={!!d.reponse} aria-hidden="true">{d.reponse ? '✓' : ''}</span>
          <span class="corps"><span>{d.texte}</span>
            {#if d.reponse}<span class="sous">Réponse le {jourMois(d.reponse.jour)}{d.reponse.mot ? ` : ${d.reponse.mot}` : ''}</span>{/if}</span>
        </button>
        {#if ouverte === d.id}
          <div class="volet">
            <input class="champ" aria-label="La demande" maxlength="120" bind:value={texte} onchange={() => corrigerDemande(projet.id, d.id, texte)} />
            {#if !d.reponse}
              <input class="champ" aria-label="Comment Dieu a répondu" placeholder="Comment Dieu a répondu (facultatif)" maxlength="160" bind:value={mot} />
            {/if}
            <span class="boutons">
              {#if d.reponse}<button type="button" class="puce" onclick={() => { repondre(projet.id, d.id, null); ouverte = null; }}>Rouvrir</button>
              {:else}<button type="button" class="puce" aria-pressed="true" onclick={() => noter(d.id)}>Réponse reçue</button>{/if}
              <button type="button" class="puce" onclick={() => { retirerDemande(projet.id, d.id); ouverte = null; }}>Retirer la demande</button>
            </span>
          </div>
        {/if}
      </li>
    {/each}
  </ul>
  {#if ajout}
    <form onsubmit={ajouter}>
      <input class="champ" aria-label="Nouvelle demande" placeholder="Ajouter une demande…" maxlength="120" bind:value={nouvelle} />
      <button type="submit" class="puce" disabled={!nouvelle.trim()}>Ajouter</button>
    </form>
  {/if}
</section>

<style>
  ul { list-style: none; margin: 6px 0 0; padding: 0; }
  .demande { display: flex; align-items: flex-start; gap: 12px; width: 100%; min-height: 44px; padding: 9px 0; background: none; border: 0; text-align: left; color: var(--encre); font-size: 15px; line-height: 1.45; }
  .corps { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .corps > span:first-child { display: block; }
  .volet { display: flex; flex-direction: column; gap: 8px; padding: 2px 0 12px; }
  .volet .boutons { margin-top: 0; }
  form { display: flex; gap: 8px; margin-top: 8px; }
  form input { flex: 1; min-width: 0; }
  form button:disabled { opacity: 0.35; }
</style>
