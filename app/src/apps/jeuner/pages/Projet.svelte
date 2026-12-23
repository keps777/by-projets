<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Chemin from '../composants/Chemin.svelte';
  import Compagnons from '../composants/Compagnons.svelte';
  import Demandes from '../composants/Demandes.svelte';
  import Etape from '../composants/Etape.svelte';
  import Partage from '../composants/Partage.svelte';
  import { jourMois, nomJour } from '../dates.ts';
  import { ajouterDate, modifierProjet, projet, retirerDate, supprimerProjet } from '../depot.ts';
  import { plein, trier } from '../logique.ts';
  import { detailForme } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();

  const jour = $derived(maintenantLocal().jour);
  const p = $derived(projet(id));
  const dates = $derived(trier(p?.jeunes ?? []));
  const aVenir = $derived(dates.filter((x) => x.jour > jour && !x.rompu));
  let choisi = $state<string | null>(null);
  const j = $derived(dates.find((x) => x.id === choisi));
  let ajout = $state(false);
  let nouveauJour = $state('');
  let nouvelleEtape = $state('');
  let refus = $state<string | null>(null);
  let merci = $state(false);
  let mot = $state('');
  let partage = $state(false);
  let suppression = $state(false);

  const complet = $derived(p ? plein(p) : null);
  const sousTitre = $derived.by(() => {
    if (!p) return '';
    const memeJour = new Set(dates.map((x) => nomJour(x.jour))).size === 1;
    const n = dates.length;
    const quoi = memeJour && n > 1 ? `${n} ${nomJour(dates[0].jour)}s` : `${n} ${n > 1 ? 'jours' : 'jour'}`;
    return `${quoi} · ${detailForme(p)}`;
  });

  function ouvrirAjout() { ajout = true; refus = null; }
  function ajouter() {
    if (!nouveauJour) return;
    refus = ajouterDate(id, nouveauJour, nouvelleEtape);
    if (!refus) { ajout = false; nouveauJour = ''; nouvelleEtape = ''; }
  }
  function exaucer(retirer: boolean) {
    if (retirer) for (const x of aVenir) retirerDate(id, x.id);
    modifierProjet(id, { exauce: { jour, mot: mot.trim() } });
    merci = false;
  }
  function supprimer() {
    supprimerProjet(id);
    routeur.aller('/jeuner/projets', true);
  }
</script>

<Coque titre={p?.intention ?? 'Jeûne introuvable'} retour="/jeuner/projets" onglets={onglets('projets')}
  action={p && !p.exauce ? { label: 'Prier pour cette intention', onclick: () => routeur.aller(`/jeuner/moment/${id}`) } : null}>
  {#if p}
    <p class="discret sous-titre">{sousTitre}</p>
    <div class="pile">
      {#if p.exauce}
        <div class="carte">
          <span class="titre-carte">Exaucée le {jourMois(p.exauce.jour)}</span>
          {#if p.exauce.mot}<span class="sous">{p.exauce.mot}</span>{/if}
          <button type="button" class="lien gris bas" onclick={() => modifierProjet(id, { exauce: null })}>Rouvrir</button>
        </div>
      {/if}
      <Demandes projet={p} {jour} />
    </div>

    {#if dates.length}
      <div class="chemin"><Chemin jeunes={dates} aujourdhui={jour} {choisi} choisir={(x) => (choisi = choisi === x ? null : x)} /></div>
      {#if !j}<p class="discret centre">Touche un jour pour le changer.</p>{/if}
    {:else}
      <p class="discret vide">Aucun jour sur ce chemin. Ajoute le premier.</p>
    {/if}

    <div class="pile">
      {#if j}
        {#key j.id}<Etape projet={p} jeune={j} {jour} fermer={() => (choisi = null)} />{/key}
      {/if}

      {#if p.avec}<Compagnons avec={p.avec} titre={`Toi, ${p.avec}`} sous="Vous marchez ensemble" />{/if}

      {#if ajout}
        <section class="carte" aria-label="Ajouter un jour">
          {#if complet}
            <p class="refus" role="alert">{complet}</p>
            <span class="boutons"><button type="button" class="puce" onclick={() => (ajout = false)}>Fermer</button></span>
          {:else}
            <label class="sous" for="jour">Jour</label>
            <input id="jour" type="date" class="champ" min={jour} bind:value={nouveauJour} />
            <label class="sous" for="nom">Nom de l’étape (facultatif)</label>
            <input id="nom" class="champ" maxlength="30" bind:value={nouvelleEtape} />
            {#if refus}<p class="refus" role="alert">{refus}</p>{/if}
            <span class="boutons">
              <button type="button" class="puce" disabled={!nouveauJour} onclick={ajouter}>Ajouter</button>
              <button type="button" class="puce" onclick={() => (ajout = false)}>Annuler l’ajout</button>
            </span>
          {/if}
        </section>
      {/if}
      {#if merci}
        <section class="carte" aria-label="Prière exaucée">
          <label class="sous" for="mot">Ce que Dieu a fait (facultatif)</label>
          <input id="mot" class="champ" maxlength="120" bind:value={mot} />
          {#if aVenir.length}
            <p class="discret">Il reste {aVenir.length} {aVenir.length > 1 ? 'jours prévus' : 'jour prévu'}.</p>
          {/if}
          <span class="boutons">
            <button type="button" class="puce" aria-pressed="true" onclick={() => exaucer(false)}>Marquer exaucée</button>
            {#if aVenir.length}<button type="button" class="puce" onclick={() => exaucer(true)}>Exaucée, retirer les jours à venir</button>{/if}
            <button type="button" class="puce" onclick={() => (merci = false)}>Fermer</button>
          </span>
        </section>
      {/if}
      {#if partage}<Partage projet={p} {jour} fermer={() => (partage = false)} />{/if}
    </div>

    <div class="liens">
      <button type="button" class="lien bas" onclick={() => (partage = true)}>Partager mon intention</button>
      {#if !p.exauce}
        <button type="button" class="lien bas" onclick={ouvrirAjout}>Ajouter un jour</button>
        <button type="button" class="lien bas" onclick={() => (merci = true)}>Prière exaucée</button>
      {/if}
      <a class="lien bas" href="/jeuner/modifier/{id}">Modifier</a>
      {#if suppression}
        <button type="button" class="lien bas" onclick={supprimer}>Confirmer la suppression</button>
        <button type="button" class="lien gris bas" onclick={() => (suppression = false)}>Garder</button>
      {:else}
        <button type="button" class="lien gris bas" onclick={() => (suppression = true)}>Supprimer</button>
      {/if}
    </div>
  {:else}
    <p class="discret">Ce jeûne n’existe plus.</p>
  {/if}
</Coque>

<style>
  .sous-titre { margin: -12px 0 12px; }
  .chemin { margin-top: 14px; }
  .vide { margin: 16px 0; }
  .carte label { display: block; margin-top: 10px; }
  .carte .champ { margin-top: 4px; }
  .liens { display: flex; flex-wrap: wrap; column-gap: 22px; margin-top: 16px; }
</style>
