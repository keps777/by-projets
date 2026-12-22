<script lang="ts">
  // La fiche d'un livre : où j'en suis, quand je finirai, le livre page par page, mes notes, ma synthèse.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Carte from '../composants/Carte.svelte';
  import Livre3D from '../composants/Livre3D.svelte';
  import Notes from '../composants/Notes.svelte';
  import PageParPage from '../composants/PageParPage.svelte';
  import VoletCorriger from '../composants/VoletCorriger.svelte';
  import VoletPreter from '../composants/VoletPreter.svelte';
  import {
    commencerSouhait, lecture, majFicheLivre, majSouhait, mettreDeCote, modifierLivre, notesDuLivre,
    relireDepuisLeDebut, reprendreLivre, retirerSouhait, type Pret
  } from '../depot.ts';
  import { duree, finPrevue, jourCourt, jourDit, rythmeDuLivre, tempsDuLivre, vitesse } from '../logique.ts';
  import { pagesParJour } from '../vues.ts';
  import { seance } from '../seance.svelte.ts';
  import { choisirLivre } from '../choix.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const auj = $derived(aujourdhui());
  const l = $derived(lecture());
  const livre = $derived(l.livres.find((b) => b.id === id));
  const souhait = $derived(l.souhaits.find((b) => b.id === id));
  const b = $derived(livre ?? souhait);
  const notes = $derived(notesDuLivre(l, id));
  const reste = $derived(livre?.total ? Math.max(0, livre.total - livre.page) : null);
  const fin = $derived(reste ? finPrevue(reste, rythmeDuLivre(id, l.seances, auj), auj) : null);
  const passe = $derived(tempsDuLivre(id, l.seances));
  const pagesHeure = $derived(vitesse(l.seances.filter((s) => s.livres[id])) ?? vitesse(l.seances));
  const jours = $derived(pagesParJour(id, l.seances, auj));
  const max = $derived(Math.max(1, ...jours));
  const synthese = $derived(livre?.fiche.synthese);
  const pret = $derived(livre ? livre.fiche.pret : souhait?.pret);
  const enCoursDeSeance = $derived(seance.chrono !== 'repos');

  const lire = () => { if (!enCoursDeSeance) seance.demarrer(id); routeur.aller('/lire/seance'); };
  function commencer() {
    if (!souhait) return;
    const nouveau = commencerSouhait(souhait);
    if (!nouveau) return;
    choisirLivre(nouveau);
    dire('Il entre au point CL');
    routeur.aller(`/lire/livre/${nouveau}`, true);
  }
  function relire() {
    if (!livre) return;
    const nouveau = relireDepuisLeDebut(livre);
    if (!nouveau) return;
    choisirLivre(nouveau);
    routeur.aller('/lire', true);
  }
  const action = $derived(
    souhait ? { label: 'Commencer ce livre', onclick: commencer }
    : !livre ? null
    : livre.statut === 'encours' ? { label: enCoursDeSeance ? 'Revenir à la séance' : `Reprendre page ${livre.page + 1}`, onclick: lire }
    : livre.statut === 'cote' ? { label: 'Reprendre ce livre', onclick: () => { reprendreLivre(id); choisirLivre(id); dire('De retour au point CL'); } }
    : synthese ? { label: 'Enseigne-le en 5 minutes', onclick: () => routeur.aller(`/lire/enseigner/${id}`) }
    : { label: 'Faire la synthèse', onclick: () => routeur.aller(`/lire/synthese/${id}`) });

  // Pourquoi je le lis : enregistré en quittant le champ.
  let pourquoi = $state<string | null>(null);
  function garderPourquoi() {
    if (pourquoi === null) return;
    if (livre) majFicheLivre(id, { pourquoi: pourquoi.trim() });
    else if (souhait) majSouhait(souhait, { pourquoi: pourquoi.trim() });
    pourquoi = null;
  }

  let volet = $state<'corriger' | 'preter' | null>(null);
  const preter = (p: Pret) => { if (livre) majFicheLivre(id, { pret: p }); else if (souhait) majSouhait(souhait, { pret: p }); };
  const rendu = () => { if (livre) majFicheLivre(id, { pret: null }); else if (souhait) majSouhait(souhait, { pret: null }); dire('Rendu'); };
  function finir() {
    if (!livre || !livre.page) return;
    modifierLivre(id, { total: livre.page });
    majFicheLivre(id, { fin: auj });
    dire('Marqué comme fini');
  }
  let sur = $state(false);
  function retirer() {
    if (!sur) { sur = true; return; }
    retirerSouhait(id);
    routeur.aller('/lire/livres?v=lire', true);
  }
</script>

<Coque titre={b?.titre ?? 'Introuvable.'} retour="/lire/livres" {action} onglets={onglets('auj')} ruban={false}>
  {#if b}
    <span class="l-sanstitre" hidden></span>
    <div class="tete">
      <Livre3D titre={b.titre} auteur={b.auteur} />
      <div class="chiffre">
        {#if livre}
          <p class="grand">{livre.statut === 'fini' ? 'Fini' : livre.total ? `${Math.round((livre.page / livre.total) * 100)} %` : `p. ${livre.page}`}</p>
          <p>
            {#if livre.statut === 'fini'}{livre.finiLe ? `Terminé le ${jourDit(livre.finiLe, auj)}` : 'Terminé'}
            {:else if fin}Fin prévue {fin === auj ? 'aujourd’hui' : `vers le ${jourDit(fin, auj)}`}
            {:else if reste && pagesHeure}Environ {duree((reste / pagesHeure) * 3600)} restantes
            {:else if !livre.total}Total de pages inconnu
            {:else}Pas encore de rythme{/if}
          </p>
          <p>Page {livre.page}{livre.total ? ` sur ${livre.total}` : ''}</p>
          {#if passe}<p>{duree(passe)} passées dedans</p>{/if}
        {:else if souhait}
          <p class="grand">À lire</p>
          <p>{souhait.total ? `${souhait.total} pages` : 'Total inconnu'}{souhait.total && pagesHeure ? `, environ ${duree((souhait.total / pagesHeure) * 3600)}` : ''}</p>
          <p>Il n’entrera au rapport que lorsque tu le commenceras.</p>
        {/if}
      </div>
    </div>
  {:else}
    <p class="discret">Ce livre n’est plus là.</p>
  {/if}

  {#if pret}
    <div class="bloc">
      <Carte signe={pret.a.slice(0, 1).toUpperCase()} sur="Chez {pret.a} depuis le {jourCourt(pret.le)}{pret.retour ? ` · retour le ${jourCourt(pret.retour)}` : ''}" titre="Prêté">
        {#snippet droite()}<button type="button" class="lien" onclick={rendu}>Rendu</button>{/snippet}
      </Carte>
    </div>
  {/if}

  {#if livre}
    {#if livre.total}
      <PageParPage {l} {id} total={livre.total} page={livre.page} {notes} />
    {:else}
      <button type="button" class="lien bloc" onclick={() => (volet = 'corriger')}>Indiquer le nombre de pages</button>
    {/if}
    {#if jours.some(Boolean)}
      <div class="quatorze">
        <div><p class="l-sur">14 jours</p><p class="l-titre">{pagesHeure ? `${Math.round(pagesHeure)} p. / h` : `${jours.reduce((t, n) => t + n, 0)} pages`}</p></div>
        <div class="barres" role="img" aria-label="Pages lues ces quatorze jours : {jours.join(', ')}">
          {#each jours as n, i (i)}<span class:ici={i === jours.length - 1} style:height="{Math.max(3, Math.round((n / max) * 38))}px"></span>{/each}
        </div>
      </div>
    {/if}
  {/if}

  {#if b}
    <div class="l-pile bloc">
      <label class="l-carte">
        <span class="l-rond" aria-hidden="true">?</span>
        <span class="l-corps">
          <span class="l-sur">Pourquoi je le lis</span>
          <textarea class="pourquoi" rows="1" value={pourquoi ?? (livre ? livre.fiche.pourquoi : souhait?.pourquoi) ?? ''} oninput={(e) => (pourquoi = e.currentTarget.value)} onblur={garderPourquoi} placeholder="Ce que j’en attends"></textarea>
        </span>
      </label>
      {#if livre}
        <Carte href={synthese ? `/lire/enseigner/${id}` : `/lire/synthese/${id}`} signe="5′" sur={livre.statut === 'fini' ? (synthese ? 'Ton exposé est prêt' : 'Maintenant qu’il est fini') : 'Quand tu l’as fini'} titre="Synthèse et enseignement" />
      {/if}
    </div>

    <div class="gestes">
      {#if livre}
        <button type="button" onclick={() => (volet = 'corriger')}>Corriger</button>
        {#if !pret}<button type="button" onclick={() => (volet = 'preter')}>Prêter</button>{/if}
        {#if livre.statut === 'encours'}<button type="button" onclick={() => { mettreDeCote(id); choisirLivre(null); dire('Mis de côté : il sort du rapport'); }}>Mettre de côté</button>{/if}
        {#if livre.statut === 'fini'}<button type="button" onclick={relire}>Relire</button>{/if}
        <button type="button" role="switch" aria-checked={!!livre.fiche.aRelire} class:oui={livre.fiche.aRelire} onclick={() => majFicheLivre(id, { aRelire: !livre.fiche.aRelire })}>{livre.fiche.aRelire ? '✓ À relire' : 'À relire'}</button>
        {#if !livre.total && livre.page}<button type="button" onclick={finir}>Marquer comme fini</button>{/if}
      {:else}
        {#if !pret}<button type="button" onclick={() => (volet = 'preter')}>Prêter</button>{/if}
        <button type="button" onclick={retirer}>{sur ? 'Toucher encore pour retirer' : 'Retirer de ma liste'}</button>
      {/if}
    </div>
  {/if}

  {#if livre}
    <section class="bloc">
      <div class="entre"><p class="rubrique">Mes notes{notes.length ? ` · ${notes.length}` : ''}</p><a class="lien" href="/lire/noter?livre={id}">Ajouter une note</a></div>
      <Notes {l} {notes} source={false} />
      {#if !notes.length}<p class="discret">Pas encore de note sur ce livre.</p>{/if}
    </section>
    <VoletCorriger {livre} ouvert={volet === 'corriger'} onfermer={() => (volet = null)} />
  {/if}
  <VoletPreter ouvert={volet === 'preter'} onfermer={() => (volet = null)} onpret={preter} />
</Coque>

<style>
  .tete { display: flex; align-items: flex-end; gap: 20px; }
  .chiffre { min-width: 0; flex: 1; font-size: 14px; color: var(--gris); }
  .chiffre p { margin: 0 0 2px; }
  .chiffre .grand { font-family: var(--serif); font-size: 60px; line-height: 1.1; color: var(--encre); margin-bottom: 8px; }
  .quatorze { display: flex; align-items: flex-end; gap: 18px; margin-top: 18px; padding: 12px 16px; background: var(--carte-papier); border: 1px solid var(--trait); border-radius: 14px; }
  .quatorze p { margin: 0; white-space: nowrap; }
  .barres { flex: 1; display: flex; align-items: flex-end; justify-content: space-between; gap: 4px; height: 40px; }
  .barres span { flex: 1; background: var(--milieu); border-radius: 2px; }
  .barres .ici { background: var(--encre); }
  .pourquoi { width: 100%; box-sizing: border-box; border: 0; background: none; padding: 0; resize: none; field-sizing: content; min-height: 24px; font-family: var(--serif); font-size: 18px; line-height: 1.3; color: var(--encre); }
  .gestes { display: flex; flex-wrap: wrap; justify-content: space-between; column-gap: 12px; margin-top: 14px; }
  .gestes button { min-height: 44px; border: 0; background: none; padding: 0; font-size: 14px; font-weight: 600; color: var(--gris); }
  .gestes .oui { color: var(--encre); }
</style>
