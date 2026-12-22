<script lang="ts">
  // Le Cahier, vue « Sujets » : un soleil par sujet (ses jours portés), et celui qu'on a choisi.
  import { untrack } from 'svelte';
  import Coque from '../../commun/Coque.svelte';
  import Ciel from '../composants/Ciel.svelte';
  import OngletsCahier from '../composants/OngletsCahier.svelte';
  import FeuilleSujet from '../composants/FeuilleSujet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ecrireSujet, personnes, sujets } from '../magasin.svelte.ts';
  import { aPorter, basculerPorte, exauces, motCourt, ouverts, pluriel } from '../logique.ts';
  import { jourCourt } from '../etat.svelte.ts';
  import { onglets } from '../onglets.ts';
  import type { Sujet } from '../modele.ts';

  let { segment }: { segment?: string } = $props();
  const jour = $derived(aujourdhui());
  // L'ordre est figé à l'ouverture : rien ne saute sous le doigt.
  const ordre = untrack(() => aPorter(ouverts(sujets())).map((s) => s.id));
  const rang = (id: string) => { const i = ordre.indexOf(id); return i < 0 ? -1 : i; };
  const attente = $derived(ouverts(sujets()).sort((a, b) => rang(a.id) - rang(b.id)));
  const repondus = $derived(exauces(sujets()));
  let choisi = $state(untrack(() => segment ?? ''));
  const courant = $derived(attente.find((s) => s.id === choisi) ?? attente[0]);
  let feuille = $state<string | null>(null);

  const nomDe = (s: Sujet) => (s.qui === 'moi' ? 'Moi' : personnes().find((p) => p.id === s.qui)?.nom ?? '');
  const court = (s: Sujet) => motCourt({ id: s.id, genre: 'sujet', qui: nomDe(s), texte: s.texte, porte: s.porte });
  function exaucer(s: Sujet) {
    ecrireSujet({ ...s, exauce: jour });
    routeur.aller(`/priere/exauce/${s.id}`);
  }
</script>

<Coque titre="À porter." surtitre={attente.length ? `Cahier · ${attente.length} en prière` : 'Cahier'} action={{ label: 'Nouveau sujet', onclick: () => (feuille = 'nouveau') }} onglets={onglets('cahier')}>
  <OngletsCahier actif="sujets" />
  {#if courant}
    <div class="soleils">
      {#each attente as s (s.id)}
        <button type="button" aria-pressed={s.id === courant.id} aria-label="{s.texte}, {pluriel(s.porte.length, 'jour')} portés" onclick={() => (choisi = s.id)}>
          <Ciel n={s.porte.length} taille={116} r0={20} rmax={2.8} fantome={16} etiquette="" centre={String(s.porte.length)} grand={24} />
          <span>{court(s)}</span><i></i>
        </button>
      {/each}
    </div>
    <section class="carte">
      <h2 class="serif">{courant.texte}</h2>
      <p class="petit">{[nomDe(courant), `${pluriel(courant.porte.length, 'jour')} ${courant.porte.length > 1 ? 'portés' : 'porté'}`, `demandé le ${jourCourt(courant.cree)}`].filter(Boolean).join(' · ')}</p>
      <div class="deux">
        <button type="button" class={courant.porte.includes(jour) ? 'second' : 'noir'} aria-pressed={courant.porte.includes(jour)} onclick={() => ecrireSujet(basculerPorte(courant, jour))}>{courant.porte.includes(jour) ? '✓ Prié' : 'J’ai prié'}</button>
        <button type="button" class="second" onclick={() => exaucer(courant)}>Il a répondu</button>
      </div>
      <button type="button" class="lien gris" onclick={() => (feuille = courant.id)}>Modifier</button>
    </section>
  {:else}
    <p class="vide serif centre">Aucun sujet en attente. Qu’as-tu à Lui demander ?</p>
  {/if}
  {#if repondus.length}
    <a class="carte rangee bloc" href="/priere/exauce/{repondus[0].id}">
      <span class="corps"><strong>Exaucés</strong><span class="petit">Revois ce qu’Il a fait</span></span><strong>{repondus.length} ›</strong>
    </a>
  {/if}
  <FeuilleSujet id={feuille} fermer={() => (feuille = null)} fait={(id) => (choisi = id)} />
</Coque>

<style>
  .soleils { display: flex; gap: 8px; overflow-x: auto; flex: none; padding-bottom: 4px; }
  .soleils button { flex: none; width: 118px; padding: 0; background: none; border: 0; color: var(--encre); }
  .soleils span { display: block; margin-top: 4px; font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  i { display: block; width: 30px; height: 3px; border-radius: 2px; margin: 8px auto 0; }
  [aria-pressed='true'] i { background: var(--encre); }
  section { margin-top: 16px; padding: 18px 18px 6px; }
  h2 { margin: 0; font-size: 27px; line-height: 1.15; font-weight: 500; overflow-wrap: anywhere; }
  p { margin: 6px 0 0; }
  .deux { display: flex; gap: 8px; margin-top: 16px; }
  .deux button { min-height: 46px; border-radius: 14px; font-size: 15px; flex: 1; }
  .vide { margin: 60px 0; font-size: 22px; color: var(--gris); }
  .bloc { margin-top: 12px; }
  .corps { flex: 1; display: flex; flex-direction: column; }
</style>
