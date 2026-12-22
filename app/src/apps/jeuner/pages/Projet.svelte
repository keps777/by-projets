<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Chemin from '../composants/Chemin.svelte';
  import Compagnons from '../composants/Compagnons.svelte';
  import { jourLong, jourMois, nomJour } from '../dates.ts';
  import { ajouterDate, marquerRompu, modifierProjet, projet, renommerEtape, retirerDate, supprimerProjet } from '../depot.ts';
  import { etat, trier } from '../logique.ts';
  import { FORMES } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();

  const jour = $derived(maintenantLocal().jour);
  const p = $derived(projet(id));
  const dates = $derived(trier(p?.jeunes ?? []));
  let choisi = $state<string | null>(null);
  const j = $derived(dates.find((x) => x.id === choisi));
  let ajout = $state(false);
  let nouveauJour = $state('');
  let nouvelleEtape = $state('');
  let refus = $state<string | null>(null);
  let merci = $state(false);
  let mot = $state('');
  let suppression = $state(false);

  const sousTitre = $derived.by(() => {
    if (!p) return '';
    const memeJour = new Set(dates.map((x) => nomJour(x.jour))).size === 1;
    const n = dates.length;
    const quoi = memeJour && n > 1 ? `${n} ${nomJour(dates[0].jour)}s` : `${n} ${n > 1 ? 'jours' : 'jour'}`;
    return `${quoi} · ${FORMES[p.forme].detail}`;
  });

  function ajouter() {
    if (!nouveauJour) return;
    refus = ajouterDate(id, nouveauJour, nouvelleEtape);
    if (!refus) { ajout = false; nouveauJour = ''; nouvelleEtape = ''; }
  }
  function exaucer() {
    modifierProjet(id, { exauce: { jour, mot: mot.trim() } });
    merci = false;
  }
  function supprimer() {
    supprimerProjet(id);
    routeur.aller('/jeuner/projets', true);
  }
</script>

<Coque titre={p?.intention ?? 'Projet introuvable'} retour="/jeuner/projets" onglets={onglets('projets')}
  action={p && !p.exauce ? { label: 'Prier pour ce projet', onclick: () => routeur.aller(`/jeuner/moment/${id}`) } : null}>
  {#if p}
    <p class="discret sous-titre">{sousTitre}</p>
    {#if p.exauce}
      <div class="carte">
        <span class="titre-carte">Exaucée le {jourMois(p.exauce.jour)}</span>
        {#if p.exauce.mot}<span class="sous">{p.exauce.mot}</span>{/if}
        <button type="button" class="lien gris" onclick={() => modifierProjet(id, { exauce: null })}>Rouvrir ce projet</button>
      </div>
    {/if}

    {#if dates.length}
      <Chemin jeunes={dates} aujourdhui={jour} {choisi} choisir={(x) => (choisi = choisi === x ? null : x)} />
    {:else}
      <p class="discret">Aucun jour sur ce chemin. Ajoute le premier.</p>
    {/if}

    <div class="pile">
      {#if j}
        {@const e = etat(j, jour)}
        <section class="carte" aria-label="Étape choisie">
          <span class="titre-carte">{jourLong(j.jour)}</span>
          <label class="sous" for="etape">Nom de l’étape</label>
          <input id="etape" class="champ" value={j.etape} maxlength="30" onchange={(ev) => renommerEtape(id, j.id, ev.currentTarget.value)} />
          <span class="boutons">
            {#if e === 'auj'}<button type="button" class="puce" onclick={() => routeur.aller(`/jeuner/rompre/${j.id}`)}>Rompre</button>
            {:else if e === 'passe'}<button type="button" class="puce" onclick={() => marquerRompu(id, j.id, { jour: j.jour, minutes: FORMES[p.forme].fin })}>Je l’ai vécu</button>
            {:else if e === 'vecu'}<button type="button" class="puce" onclick={() => marquerRompu(id, j.id, null)}>Annuler « vécu »</button>{/if}
            <button type="button" class="puce" onclick={() => { retirerDate(id, j.id); choisi = null; }}>Retirer ce jour</button>
          </span>
        </section>
      {/if}

      {#if p.avec}<Compagnons avec={p.avec} titre={`Toi, ${p.avec}`} sous="Vous marchez ensemble" />{/if}

      {#if ajout}
        <section class="carte" aria-label="Ajouter un jour">
          <label class="sous" for="jour">Jour</label>
          <input id="jour" type="date" class="champ" min={jour} bind:value={nouveauJour} />
          <label class="sous" for="nom">Nom de l’étape (facultatif)</label>
          <input id="nom" class="champ" maxlength="30" bind:value={nouvelleEtape} />
          {#if refus}<p class="refus" role="alert">{refus}</p>{/if}
          <span class="boutons">
            <button type="button" class="puce" disabled={!nouveauJour} onclick={ajouter}>Ajouter</button>
            <button type="button" class="puce" onclick={() => { ajout = false; refus = null; }}>Annuler</button>
          </span>
        </section>
      {/if}
      {#if merci}
        <section class="carte" aria-label="Prière exaucée">
          <label class="sous" for="mot">Ce que Dieu a fait (facultatif)</label>
          <input id="mot" class="champ" maxlength="120" bind:value={mot} />
          <span class="boutons">
            <button type="button" class="puce" onclick={exaucer}>Marquer exaucée</button>
            <button type="button" class="puce" onclick={() => (merci = false)}>Annuler</button>
          </span>
        </section>
      {/if}
    </div>

    <div class="liens">
      {#if !p.exauce}
        {#if !ajout}<button type="button" class="lien" onclick={() => (ajout = true)}>Ajouter un jour</button>{/if}
        {#if !merci}<button type="button" class="lien" onclick={() => (merci = true)}>Prière exaucée</button>{/if}
      {/if}
      <a class="lien" href="/jeuner/modifier/{id}">Modifier</a>
      {#if suppression}
        <button type="button" class="lien" onclick={supprimer}>Confirmer la suppression</button>
        <button type="button" class="lien gris" onclick={() => (suppression = false)}>Garder</button>
      {:else}
        <button type="button" class="lien gris" onclick={() => (suppression = true)}>Supprimer</button>
      {/if}
    </div>
  {:else}
    <p class="discret">Ce projet n’existe plus.</p>
  {/if}
</Coque>

<style>
  .sous-titre { margin: -12px 0 12px; }
  .carte .champ { margin-top: 4px; }
  .carte label { margin-top: 10px; }
  .boutons { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .liens { display: flex; flex-wrap: wrap; column-gap: 22px; margin-top: 16px; }
  .liens .lien { min-height: 44px; display: inline-flex; align-items: center; }
</style>
