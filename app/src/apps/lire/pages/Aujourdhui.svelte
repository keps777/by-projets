<script lang="ts">
  // Reprendre mon livre là où j'en suis, en un geste.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui, horloge } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Barre from '../composants/Barre.svelte';
  import Couverture from '../composants/Couverture.svelte';
  import FormNote from '../composants/FormNote.svelte';
  import { ajouterNoteLecture, enCours, lecture, majNote, titreDe } from '../depot.ts';
  import { aRelire, chronoTexte, duree, finPrevue, jourDit, jourLong, rythmeDuLivre, vitesse } from '../logique.ts';
  import { seance } from '../seance.svelte.ts';
  import { choisirLivre, livreChoisi } from '../choix.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const l = $derived(lecture());
  const lus = $derived(enCours(l));
  let choisi = $state(livreChoisi());
  const chrono = $derived(seance.chrono);
  const ouvert = $derived(seance.etat);
  const courant = $derived((ouvert && l.livres.find((b) => b.id === ouvert.livre)) || lus.find((b) => b.id === choisi) || lus[0]);
  const reste = $derived(courant?.total ? courant.total - courant.page : null);
  const pagesHeure = $derived(vitesse(l.seances));
  const restant = $derived(reste && pagesHeure ? duree((reste / pagesHeure) * 3600) : '');
  const fin = $derived(courant && reste ? finPrevue(reste, rythmeDuLivre(courant.id, l.seances, auj), auj) : null);
  const luAuj = $derived(l.seances.reduce((t, s) => t + (s.jour === auj ? s.temps : 0), 0));
  const pas = $derived(l.notes.find((n) => n.type === 'vivre' && !n.vecu));
  const dues = $derived(aRelire(l.notes, auj).length);
  const aResumer = $derived(l.livres.filter((b) => b.statut === 'fini' && !b.fiche.synthese && b.finiLe && b.finiLe >= auj.slice(0, 7)).sort((a, b) => (b.finiLe ?? '').localeCompare(a.finiLe ?? ''))[0]);

  let noter = $state(false);

  function commencer() {
    if (chrono === 'repos') { if (!courant) return routeur.aller('/lire/ajouter'); seance.demarrer(courant.id); }
    routeur.aller('/lire/seance');
  }
  const titre = $derived(chrono !== 'repos' ? 'Séance en cours.' : !courant ? 'Choisis un livre.' : courant.page ? `Reprends page\u00a0${courant.page + 1}.` : 'Ouvre la page\u00a01.');
  const action = $derived({ label: chrono !== 'repos' ? `Revenir à la séance · ${chronoTexte(seance.secondes(horloge.maintenant))}` : courant ? 'Commencer à lire' : 'Ajouter un livre', onclick: commencer });
</script>

<Coque {titre} surtitre={jourLong(auj)} {action} onglets={onglets('auj')} ruban>
  {#if courant}
    <Couverture titre={courant.titre} auteur={courant.auteur} href="/lire/livre/{courant.id}" />
    <div class="ou">
      <p class="entre"><span>Page {courant.page}{courant.total ? ` sur ${courant.total}` : ''}</span><span class="discret">{restant ? `environ ${restant} restantes` : ''}</span></p>
      <Barre valeur={courant.page} total={courant.total} />
      <p class="discret sous">
        {fin ? `Fini vers le ${jourDit(fin, auj)} à ce rythme · ` : ''}{luAuj ? `${duree(luAuj)} lues aujourd’hui` : 'Rien lu aujourd’hui'}{l.regle.minutes ? ` sur ${l.regle.minutes} min` : ''}
      </p>
      <button type="button" class="lien" onclick={() => (noter = true)}>Noter une pensée</button>
    </div>
  {:else}
    <p class="discret">Aucun livre en cours. Ajoute celui que tu as entre les mains : tu le reprendras ici d’un seul geste.</p>
  {/if}

  {#if pas}
    <section class="bloc">
      <p class="rubrique">Ton pas à vivre</p>
      <p class="pas-texte">{pas.texte}</p>
      <button type="button" class="lien" onclick={() => { majNote(pas, { vecu: auj }); dire('Vécu. C’est noté.'); }}>Je l’ai vécu</button>
    </section>
  {/if}

  <div class="bloc filets">
    {#if aResumer}<a class="rang" href="/lire/synthese/{aResumer.id}"><span class="gauche"><span class="titre">Fais la synthèse</span><span class="discret">{aResumer.titre}, terminé</span></span><span class="fleche">→</span></a>{/if}
    {#if dues}<a class="rang" href="/lire/relire"><span>{dues} {dues > 1 ? 'notes' : 'note'} à relire</span><span class="fleche">→</span></a>{/if}
  </div>

  {#if chrono === 'repos' && lus.length > 1}
    <section class="bloc">
      <p class="rubrique">Aussi en cours</p>
      <div class="filets">
        {#each lus.filter((b) => b.id !== courant?.id) as b (b.id)}
          <button type="button" class="rang" onclick={() => { choisirLivre(b.id); choisi = b.id; document.querySelector('.defile')?.scrollTo({ top: 0 }); }}>
            <span class="gauche"><span class="titre">{b.titre}</span><span class="discret">Page {b.page}{b.total ? ` sur ${b.total}` : ''}</span></span>
            <span class="fleche">Choisir</span>
          </button>
        {/each}
      </div>
    </section>
  {/if}

  <Volet ouvert={noter} onfermer={() => (noter = false)} label="Noter une pensée">
    <h2>Noter une pensée</h2>
    <p class="discret">{titreDe(l, courant?.id)}</p>
    <FormNote page={courant?.page || null} onenregistrer={(n) => { ajouterNoteLecture({ livre: courant?.id ?? null, ...n }, auj); noter = false; dire('Note gardée'); }} />
  </Volet>
</Coque>

<style>
  .ou { margin-top: 22px; }
  .sous { margin-top: 10px; }
  .pas-texte { font-family: var(--serif); font-size: 20px; line-height: 1.4; }
</style>
