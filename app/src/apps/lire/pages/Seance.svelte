<script lang="ts">
  // La séance : le chrono, les notes au fil des pages, puis la page atteinte et un pas à vivre.
  import Coque from '../../commun/Coque.svelte';
  import { horloge, aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import FormNote from '../composants/FormNote.svelte';
  import Notes from '../composants/Notes.svelte';
  import { ajouterNoteLecture, enCours, lecture } from '../depot.ts';
  import { chronoTexte, duree } from '../logique.ts';
  import { seance } from '../seance.svelte.ts';
  import { choisirLivre } from '../choix.ts';

  const l = $derived(lecture());
  const etat = $derived(seance.etat);
  const livre = $derived(etat && l.livres.find((b) => b.id === etat.livre));
  const notes = $derived(etat ? l.notes.filter((n) => etat.notes.includes(n.id)) : []);
  const secondes = $derived(seance.secondes(horloge.maintenant));
  const pause = $derived(seance.chrono === 'arret');

  let sorti = false;
  // Plus de chrono (validé ou annulé ailleurs) : retour à l'accueil.
  $effect(() => { if (seance.chrono === 'repos' && !sorti) routeur.aller('/lire', true); });

  // Fin de séance : la page atteinte (au moins la dernière page notée) et le temps, corrigeables.
  let page = $state<string | null>(null);
  let minutes = $state<string | null>(null);
  let pas = $state('');
  const depart = $derived(livre?.page ?? 0);
  const proposee = $derived(Math.max(depart, ...notes.map((n) => n.page ?? 0)));
  const borne = (n: number) => Math.max(depart, livre?.total ? Math.min(n, livre.total) : n);
  const saisie = $derived(page ?? String(proposee));
  const atteinte = $derived(borne(parseInt(saisie, 10) || depart));
  const minutesDites = $derived(minutes ?? String(Math.round(secondes / 60)));
  const temps = $derived(minutes === null ? secondes : Math.max(0, Math.min(6000, parseInt(minutes, 10) || 0)) * 60);
  const ajuster = (d: number) => (page = String(borne(atteinte + d)));

  function terminer() {
    if (!livre) return;
    const pages = atteinte - depart, total = livre.total, id = livre.id;
    sorti = true;
    if (!seance.enregistrer({ secondes: temps, pages, page: atteinte, pas })) { sorti = false; dire('Rattache d’abord le point CL à un projet (Réglages)'); return; }
    choisirLivre(null);
    const fini = !!total && atteinte >= total;
    dire(fini ? 'Livre terminé. Fais sa synthèse.' : temps || pages ? `Au point CL : ${[pages ? `+${pages} p` : '', temps ? duree(temps) : ''].filter(Boolean).join(' · ')}` : 'Rien à enregistrer');
    routeur.aller(fini ? `/lire/livre/${id}` : '/lire', true);
  }
  function annuler() {
    sorti = true;
    seance.annuler();
    dire(notes.length ? 'Séance annulée. Tes notes sont gardées.' : 'Séance annulée');
    routeur.aller('/lire', true);
  }
  let sur = $state(false);
</script>

{#if etat && livre && etat.fin}
  <Coque titre="Jusqu’où ?" surtitre="Séance finie" action={{ label: 'Terminé', onclick: terminer }} ruban={false}>
    <p class="discret">{livre.titre}. Tu étais à la page {depart}{livre.total ? ` sur ${livre.total}` : ''}.</p>
    <p class="etiquette-champ bloc">Page atteinte</p>
    <div class="pas">
      <button type="button" aria-label="Une page de moins" onclick={() => ajuster(-1)}>−</button>
      <input inputmode="numeric" value={saisie} oninput={(e) => (page = e.currentTarget.value.replace(/\D/g, ''))} onblur={() => (page = String(atteinte))} onfocus={(e) => e.currentTarget.select()} aria-label="Page atteinte" />
      <button type="button" aria-label="Une page de plus" onclick={() => ajuster(1)}>+</button>
    </div>
    <p class="centre discret">{atteinte - depart ? `+${atteinte - depart} pages` : 'Aucune page de plus'}{livre.total && atteinte >= livre.total ? ' · tu as fini le livre' : ''}</p>
    <div class="champs bloc">
      <label>Temps lu (minutes)
        <input class="champ" inputmode="numeric" value={minutesDites} oninput={(e) => (minutes = e.currentTarget.value.replace(/\D/g, ''))} onfocus={(e) => e.currentTarget.select()} />
      </label>
      <label>Un pas à vivre
        <textarea class="champ" rows="3" bind:value={pas} placeholder="Ce que je vais faire, précisément (facultatif)"></textarea>
      </label>
    </div>
    <button type="button" class="lien bloc" onclick={() => seance.reprendre()}>Reprendre la lecture</button>
  </Coque>
{:else if etat && livre}
  <Coque titre={pause ? 'En pause.' : 'Lis.'} surtitre="{livre.titre} · depuis la page {depart + 1}" retour="/lire"
    secondaire={{ label: pause ? 'Reprendre' : 'Pause', onclick: () => (pause ? seance.reprendre() : seance.pause()) }}
    action={{ label: 'J’ai fini ma séance', onclick: () => seance.terminer() }} ruban={false}>
    <p class="chrono" class:pause role="timer" aria-label="Temps de lecture">{chronoTexte(secondes)}</p>
    <FormNote page={proposee || null} onenregistrer={(n) => { const id = ajouterNoteLecture({ livre: livre.id, ...n }, aujourdhui()); if (id) seance.noter(id); }} />
    {#if notes.length}
      <section class="bloc">
        <p class="rubrique">Pendant cette séance</p>
        <Notes {l} {notes} source={false} />
      </section>
    {/if}
    <button type="button" class="lien gris bloc" onclick={() => (sur ? annuler() : (sur = true))}>{sur ? 'Toucher encore pour annuler la séance' : 'Annuler la séance'}</button>
  </Coque>
{:else if seance.chrono !== 'repos'}
  <Coque titre="Quel livre ?" surtitre="Un chrono CL tourne" retour="/lire">
    <div class="filets">
      {#each enCours(l) as b (b.id)}
        <button type="button" class="rang" onclick={() => seance.demarrer(b.id)}><span class="gauche"><span class="titre">{b.titre}</span><span class="discret">Page {b.page}{b.total ? ` sur ${b.total}` : ''}</span></span><span class="fleche">→</span></button>
      {/each}
    </div>
    <a class="lien" href="/lire/ajouter">Ajouter un livre</a>
    <button type="button" class="lien gris bloc" onclick={annuler}>Annuler ce chrono</button>
  </Coque>
{/if}

<style>
  .chrono { font-family: var(--serif); font-size: 92px; line-height: 1; text-align: center; margin: 6vh 0 7vh; font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
  .chrono.pause { color: var(--gris); }
  .centre { text-align: center; }
</style>
