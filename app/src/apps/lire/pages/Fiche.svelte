<script lang="ts">
  // La fiche d'un livre : où j'en suis, quand je finirai, mes notes, ma synthèse.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Barre from '../composants/Barre.svelte';
  import FormNote from '../composants/FormNote.svelte';
  import Notes from '../composants/Notes.svelte';
  import {
    ajouterNoteLecture, ajouterPages, commencerSouhait, corrigerPage, lecture, majFicheLivre, majSouhait, mettreDeCote,
    modifierLivre, notesDuLivre, relireDepuisLeDebut, reprendreLivre, retirerSouhait
  } from '../depot.ts';
  import { duree, enFinDePhrase, finPrevue, jourCourt, jourDit, rythmeDuLivre, tempsDuLivre, vitesse } from '../logique.ts';
  import { seance } from '../seance.svelte.ts';
  import { choisirLivre } from '../choix.ts';

  let { id }: { id: string } = $props();
  const auj = $derived(aujourdhui());
  const l = $derived(lecture());
  const livre = $derived(l.livres.find((b) => b.id === id));
  const souhait = $derived(l.souhaits.find((b) => b.id === id));
  const notes = $derived(notesDuLivre(l, id));
  const reste = $derived(livre?.total ? Math.max(0, livre.total - livre.page) : null);
  const rythme = $derived(livre ? rythmeDuLivre(id, l.seances, auj) : null);
  const fin = $derived(reste ? finPrevue(reste, rythme, auj) : null);
  const passe = $derived(tempsDuLivre(id, l.seances));
  const pagesHeure = $derived(vitesse(l.seances));
  const synthese = $derived(livre?.fiche.synthese);
  const pret = $derived(livre ? livre.fiche.pret : souhait?.pret);

  const lire = () => { if (seance.chrono === 'repos') seance.demarrer(id); routeur.aller('/lire/seance'); };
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
    : livre.statut === 'encours' ? { label: seance.chrono !== 'repos' ? 'Revenir à la séance' : `Reprendre à la page ${livre.page + 1}`, onclick: lire }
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

  let volet = $state<'note' | 'corriger' | 'preter' | null>(null);
  let cTitre = $state(''), cAuteur = $state(''), cPage = $state(''), cTotal = $state(''), cAuj = $state(true);
  function ouvrirCorriger() {
    if (!livre) return;
    cTitre = livre.titre; cAuteur = livre.auteur; cPage = String(livre.page); cTotal = livre.total ? String(livre.total) : ''; cAuj = true; volet = 'corriger';
  }
  const ecart = $derived(livre ? (parseInt(cPage, 10) || 0) - livre.page : 0);
  function corriger() {
    if (!livre || !cTitre.trim()) return;
    const total = parseInt(cTotal, 10) > 0 ? parseInt(cTotal, 10) : null;
    modifierLivre(id, { titre: cTitre.trim(), auteur: cAuteur.trim(), total });
    const page = parseInt(cPage, 10);
    if (page >= 0 && page !== livre.page) corrigerPage({ ...livre, titre: cTitre.trim(), total }, page, auj, cAuj);
    volet = null;
    dire('Corrigé');
  }

  let qui = $state(''), retour = $state('');
  function preter() {
    if (!qui.trim()) return;
    const p = { a: qui.trim(), le: auj, retour: retour || null };
    if (livre) majFicheLivre(id, { pret: p }); else if (souhait) majSouhait(souhait, { pret: p });
    volet = null; qui = ''; retour = '';
  }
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
  const b = $derived(livre ?? souhait);
</script>

<Coque titre={b?.titre ?? 'Introuvable.'} surtitre={b?.auteur || 'Livre'} retour="/lire/livres" {action}>
  {#if (b?.titre.length ?? 0) > 16}<span class="titre-long" hidden></span>{/if}
  {#if livre}
    <p class="grand">{livre.statut === 'fini' ? 'Fini' : `Page ${livre.page}`}<span class="discret">{livre.total ? (livre.statut === 'fini' ? ` · ${livre.total} pages` : ` sur ${livre.total}`) : ''}</span></p>
    <Barre valeur={livre.page} total={livre.total} />
    <p class="discret chiffres">
      {#if livre.statut === 'fini'}{livre.finiLe ? enFinDePhrase(`Terminé le ${jourDit(livre.finiLe, auj)}`) : 'Terminé.'}
      {:else if fin && rythme}À {Math.max(1, Math.round(rythme))} pages par jour, fini vers le {enFinDePhrase(jourDit(fin, auj))}
      {:else if reste && pagesHeure}Encore {reste} pages, environ {duree((reste / pagesHeure) * 3600)}.
      {:else if reste}Encore {reste} pages.{/if}
      {#if passe} {duree(passe)} passées dessus.{/if}
    </p>
  {:else if souhait}
    <p class="discret">À lire{souhait.total ? ` · ${souhait.total} pages` : ''}{souhait.total && pagesHeure ? `, environ ${duree((souhait.total / pagesHeure) * 3600)}` : ''}. Il n’entrera au rapport que lorsque tu le commenceras.</p>
  {:else}
    <p class="discret">Ce livre n’est plus là.</p>
  {/if}
  {#if pret}
    <p class="prete"><span><span class="point-rouge"></span>Chez {pret.a} depuis le {jourCourt(pret.le)}{pret.retour ? `, retour le ${jourCourt(pret.retour)}` : ''}</span><button type="button" class="lien" onclick={rendu}>Rendu</button></p>
  {/if}

  {#if b}
    <div class="champs bloc">
      <label>Pourquoi je le lis
        <textarea class="champ" rows="2" value={pourquoi ?? (livre ? livre.fiche.pourquoi : souhait?.pourquoi) ?? ''} oninput={(e) => (pourquoi = e.currentTarget.value)} onblur={garderPourquoi} placeholder="Ce que j’en attends"></textarea>
      </label>
    </div>
  {/if}

  {#if livre}
    <section class="bloc">
      <div class="entre"><p class="rubrique">Mes notes{notes.length ? ` · ${notes.length}` : ''}</p><button type="button" class="lien" onclick={() => (volet = 'note')}>Ajouter une note</button></div>
      <Notes {l} {notes} source={false} />
      {#if !notes.length}<p class="discret">Pas encore de note sur ce livre.</p>{/if}
    </section>

    <section class="bloc">
      <p class="rubrique">Synthèse</p>
      {#if synthese}
        <p class="ecriture">{synthese.phrase}</p>
        {#if synthese.idees.some(Boolean)}<ol>{#each synthese.idees.filter(Boolean) as i, n (n)}<li>{i}</li>{/each}</ol>{/if}
        {#if synthese.acte}<p class="discret">Un acte : {synthese.acte}</p>{/if}
      {/if}
      <div class="filets">
        <a class="rang" href="/lire/synthese/{id}"><span>{synthese ? 'Modifier la synthèse' : 'Faire la synthèse'}</span><span class="fleche">→</span></a>
        <a class="rang" href="/lire/enseigner/{id}"><span>Enseigne-le en 5 minutes</span><span class="fleche">→</span></a>
      </div>
    </section>
  {/if}

  {#if b}
    <section class="bloc">
      <p class="rubrique">Ce livre</p>
      <div class="filets">
        {#if livre}
          <button type="button" class="rang" onclick={ouvrirCorriger}><span>Corriger la page, le titre, le total</span></button>
          {#if !livre.total && livre.page}<button type="button" class="rang" onclick={finir}><span>Marquer comme fini</span></button>{/if}
          <button type="button" class="rang" role="switch" aria-checked={!!livre.fiche.aRelire} onclick={() => majFicheLivre(id, { aRelire: !livre.fiche.aRelire })}><span>À relire un jour</span><span class:tu-es-ici={livre.fiche.aRelire} class="fleche">{livre.fiche.aRelire ? 'Oui' : 'Non'}</span></button>
          {#if livre.statut === 'fini'}<button type="button" class="rang" onclick={relire}><span>Relire depuis le début</span></button>{/if}
          {#if livre.statut === 'encours'}<button type="button" class="rang" onclick={() => { mettreDeCote(id); choisirLivre(null); dire('Mis de côté : il sort du rapport'); }}><span>Mettre de côté</span></button>{/if}
        {/if}
        {#if !pret}<button type="button" class="rang" onclick={() => (volet = 'preter')}><span>Prêter ce livre</span></button>{/if}
        {#if souhait}<button type="button" class="rang" onclick={retirer}><span>{sur ? 'Toucher encore pour retirer' : 'Retirer de ma liste'}</span></button>{/if}
      </div>
    </section>
  {/if}

  <Volet ouvert={volet === 'note'} onfermer={() => (volet = null)} label="Ajouter une note">
    <h2>Ajouter une note</h2>
    <FormNote page={livre?.page || null} onenregistrer={(n) => { ajouterNoteLecture({ livre: id, ...n }, auj); volet = null; dire('Note gardée'); }} />
  </Volet>

  <Volet ouvert={volet === 'corriger'} onfermer={() => (volet = null)} label="Corriger le livre">
    <h2>Corriger</h2>
    <div class="champs">
      <label>Titre <input class="champ" bind:value={cTitre} /></label>
      <label>Auteur <input class="champ" bind:value={cAuteur} /></label>
      <div class="deux">
        <label>Ma page <input class="champ" bind:value={cPage} inputmode="numeric" /></label>
        <label>Pages au total <input class="champ" bind:value={cTotal} inputmode="numeric" /></label>
      </div>
      {#if ecart > 0}
        <div class="puces" role="group" aria-label="Quand les pages ont été lues">
          <button type="button" class="puce" aria-pressed={cAuj} onclick={() => (cAuj = true)}>+{ecart} lues aujourd’hui</button>
          <button type="button" class="puce" aria-pressed={!cAuj} onclick={() => (cAuj = false)}>Lues avant</button>
        </div>
      {:else if ecart < 0}
        <p class="discret">{-ecart} pages seront retirées de tes dernières lectures.</p>
      {/if}
    </div>
    <button type="button" class="valider" onclick={corriger}>Enregistrer</button>
  </Volet>

  <Volet ouvert={volet === 'preter'} onfermer={() => (volet = null)} label="Prêter ce livre">
    <h2>Prêter</h2>
    <div class="champs">
      <label>À qui <input class="champ" bind:value={qui} placeholder="Prénom" /></label>
      <label>Retour souhaité <input class="champ" type="date" bind:value={retour} min={auj} /></label>
    </div>
    <button type="button" class="valider" disabled={!qui.trim()} onclick={preter}>C’est prêté</button>
  </Volet>
</Coque>

<style>
  .grand { font-family: var(--serif); font-size: 36px; }
  .grand .discret { font-size: 20px; }
  .chiffres { margin-top: 10px; }
  .prete { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 14px; font-size: 14px; }
  ol { padding-left: 20px; margin: 8px 0; font-family: var(--serif); font-size: 17px; line-height: 1.5; }
  .valider { min-height: 52px; flex: none; border-radius: 16px; border: 1px solid var(--encre); background: var(--encre); color: var(--papier); font-size: 16px; font-weight: 600; }
  .valider:disabled { opacity: 0.35; }
</style>
