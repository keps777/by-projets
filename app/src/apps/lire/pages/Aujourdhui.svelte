<script lang="ts">
  // Reprendre mon livre là où j'en suis, en un geste.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui, horloge } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Carte from '../composants/Carte.svelte';
  import Livre3D from '../composants/Livre3D.svelte';
  import Reglette from '../composants/Reglette.svelte';
  import { enCours, lecture, majNote } from '../depot.ts';
  import { aRelire, chronoTexte, duree, finPrevue, jourDit, jourLong, rythmeDuLivre, vitesse } from '../logique.ts';
  import { ordinal } from '../vues.ts';
  import { seance } from '../seance.svelte.ts';
  import { choisirLivre, livreChoisi } from '../choix.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const an = $derived(auj.slice(0, 4));
  const l = $derived(lecture());
  const lus = $derived(enCours(l));
  let choisi = $state(livreChoisi());
  const chrono = $derived(seance.chrono);
  const ouvert = $derived(seance.etat);
  const courant = $derived((ouvert && l.livres.find((b) => b.id === ouvert.livre)) || lus.find((b) => b.id === choisi) || lus[0]);
  const reste = $derived(courant?.total ? courant.total - courant.page : null);
  const pagesHeure = $derived(vitesse(l.seances));
  const fin = $derived(courant && reste ? finPrevue(reste, rythmeDuLivre(courant.id, l.seances, auj), auj) : null);
  const luAuj = $derived(l.seances.reduce((t, s) => t + (s.jour === auj ? s.temps : 0), 0));
  const finis = $derived(l.livres.filter((b) => b.statut === 'fini'));
  const rang = $derived(finis.filter((b) => b.finiLe?.startsWith(an)).length + 1);
  const promesse = $derived(!reste ? '' : `${pagesHeure ? duree((reste / pagesHeure) * 3600) : `${reste} ${reste > 1 ? 'pages' : 'page'}`} et c’est ton ${ordinal(rang)} livre de ${an}`);
  const pas = $derived(l.notes.find((n) => n.type === 'vivre' && !n.vecu));
  const dues = $derived(aRelire(l.notes, auj).length);
  const aResumer = $derived(finis.filter((b) => !b.fiche.synthese && b.finiLe && b.finiLe >= auj.slice(0, 7)).sort((a, b) => (b.finiLe ?? '').localeCompare(a.finiLe ?? ''))[0]);

  function commencer() {
    if (chrono === 'repos') { if (!courant) return routeur.aller('/lire/ajouter'); seance.demarrer(courant.id); }
    routeur.aller('/lire/seance');
  }
  const titre = $derived(chrono !== 'repos' ? 'Séance en cours.' : !courant ? 'Choisis un livre.' : courant.page ? `Reprends page\u00a0${courant.page + 1}.` : 'Ouvre la page\u00a01.');
  const action = $derived({ label: chrono !== 'repos' ? `Revenir à la séance · ${chronoTexte(seance.secondes(horloge.maintenant))}` : courant ? 'Commencer à lire' : 'Ajouter un livre', onclick: commencer });
  const secondaire = $derived(courant ? { label: 'Noter', onclick: () => routeur.aller(`/lire/noter?livre=${courant.id}`) } : null);
  const biblio = $derived(!l.livres.length && !l.souhaits.length ? 'Tes livres' : `${lus.length} ${lus.length > 1 ? 'ouverts' : 'ouvert'} · ${finis.length} ${finis.length > 1 ? 'finis' : 'fini'}`);
</script>

<Coque {titre} surtitre={jourLong(auj)} {action} {secondaire} onglets={onglets('auj')} ruban={false}>
  <span class="l-duo" hidden></span>
  {#if courant}
    <a class="objet" href="/lire/livre/{courant.id}" aria-label="Fiche de {courant.titre}"><Livre3D titre={courant.titre} auteur={courant.auteur} grand signet /></a>
    {#if courant.total}<Reglette page={courant.page} total={courant.total} />{/if}
    <p class="ligne"><span>{courant.total ? `${courant.page} / ${courant.total}` : `Page ${courant.page}`}</span><strong>{promesse}</strong></p>
    <p class="sous">
      {fin ? `Fini vers le ${jourDit(fin, auj)} à ce rythme · ` : ''}{luAuj ? `${duree(luAuj)} lues aujourd’hui` : 'Rien lu aujourd’hui'}{l.regle.minutes ? ` sur ${l.regle.minutes} min` : ''}
    </p>
  {:else}
    <p class="discret vide">Aucun livre en cours. Ajoute celui que tu as entre les mains : tu le reprendras ici d’un seul geste.</p>
  {/if}

  <div class="l-pile cartes">
    {#if pas}
      <Carte sur="À vivre" titre={pas.texte}>
        {#snippet marque()}<button type="button" class="l-rond" aria-label="Je l’ai vécu" onclick={() => { majNote(pas, { vecu: auj }); dire('Vécu. C’est noté.'); }}>✓</button>{/snippet}
      </Carte>
    {/if}
    {#if aResumer}<Carte href="/lire/synthese/{aResumer.id}" signe="5′" sur="{aResumer.titre}, terminé" titre="Fais la synthèse" />{/if}
    {#if l.notes.length}<Carte href="/lire/cahier" signe={String(dues)} sur="Ton cahier" titre={dues > 1 ? 'Notes à relire' : dues ? 'Note à relire' : 'Rien à relire aujourd’hui'} />{/if}
    <Carte href="/lire/livres" signe="▥" sur={biblio} titre="Ma bibliothèque" />
  </div>

  {#if chrono === 'repos' && lus.length > 1}
    <section class="bloc">
      <p class="rubrique">Aussi en cours</p>
      <div class="l-pile">
        {#each lus.filter((b) => b.id !== courant?.id) as b (b.id)}
          <Carte sur="Page {b.page}{b.total ? ` sur ${b.total}` : ''}" titre={b.titre} signe="▯" onclick={() => { choisirLivre(b.id); choisi = b.id; document.querySelector('.defile')?.scrollTo({ top: 0 }); }}>
            {#snippet droite()}<span class="discret">Choisir</span>{/snippet}
          </Carte>
        {/each}
      </div>
    </section>
  {/if}
</Coque>

<style>
  .objet { display: block; margin: -6px 0 6px; text-decoration: none; }
  .ligne { display: flex; justify-content: space-between; gap: 12px; margin: 4px 0 0; font-size: 13px; color: var(--gris); }
  .ligne strong { color: var(--encre); font-weight: 600; text-align: right; }
  .sous { margin: 4px 0 0; font-size: 12px; color: var(--gris); }
  .vide { margin-bottom: 8px; }
  .cartes { margin-top: 14px; }
</style>
