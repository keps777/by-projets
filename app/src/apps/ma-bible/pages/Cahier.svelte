<script lang="ts">
  // Le cahier (spec §38) : surlignages, notes et historique des lectures.
  import { LIVRES } from '@core/bible.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { chargerLivre, referenceTexte } from '../../../data/actions/bible.ts';
  import { livres, titreChapitre } from '../../../data/actions/livres.ts';
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { rencontres } from '../../rdqd/etat.svelte.ts';
  import TexteMarque from '../composants/TexteMarque.svelte';
  import NoteVolet from '../composants/NoteVolet.svelte';
  import NomsCouleurs from '../composants/NomsCouleurs.svelte';
  import Annulable from '../composants/Annulable.svelte';
  import { onglets } from '../onglets.ts';
  import { adresse, ecrireReglages, lireReglages, placeRetenue } from '../reglages.ts';
  import { passages, type Passage } from '../noyau/liste.ts';
  import { depuisDarby, type Ref } from '../noyau/numerotation.ts';
  import { medites } from '../noyau/medites.ts';
  import { recentes, resumeChapitres, type Entree } from '../noyau/compteur.ts';
  import { effacer, lectures, remettre, retirerDe } from '../journal.ts';
  import { COULEURS, etats, hexDe, instantane, nomCouleur, nomsCouleurs, noterRefs, recolorer, surveiller } from '../surlignages.ts';

  type Vue = 'surlignages' | 'notes' | 'historique';
  const VUES: { id: Vue; nom: string }[] = [{ id: 'surlignages', nom: 'Surlignages' }, { id: 'notes', nom: 'Notes' }, { id: 'historique', nom: 'Historique' }];
  const vue = $derived((VUES.find((v) => v.id === routeur.params.get('vue'))?.id ?? 'surlignages') as Vue);
  const version = (() => { const v = lireReglages().version; return v === 'darby' ? 'darby' : 'lsg'; })();

  const tous = $derived((surveiller(), passages(etats())));
  const noms = $derived((surveiller(), nomsCouleurs()));
  const toutes = $derived((surveiller(), rencontres()));
  let couleur = $state<string | null>(null);
  let livre = $state(-1);
  let meditesSeuls = $state(false);

  // Les textes des livres qui portent des marques.
  let textes = $state.raw<Record<string, string[][]>>({});
  const demandes = new Set<string>();
  $effect(() => {
    for (const l of new Set(tous.map((p) => p.l))) for (const v of ['darby', 'lsg']) {
      const k = `${v}.${l}`;
      if (demandes.has(k)) continue;
      demandes.add(k);
      void chargerLivre(v, l).then((t) => { textes = { ...textes, [k]: t }; }).catch(() => demandes.delete(k));
    }
  });
  const meds = $derived.by(() => {
    const m = new Map<number, Map<string, string[]>>();
    for (const l of new Set(tous.map((p) => p.l))) m.set(l, medites(l, toutes, { darby: textes[`darby.${l}`], lsg: textes[`lsg.${l}`] }));
    return m;
  });
  const estMedite = (p: Passage) => p.versets.some((v) => meds.get(p.l)?.has(`${p.c}.${v}`));

  /** Les versets du passage dans une version : numéros et texte. */
  function natifs(p: Passage, v: string): Ref[] {
    const vus = new Map<string, Ref>();
    for (const n of p.versets) { const r = depuisDarby(v, p.l, p.c, n); vus.set(String(r), r); }
    return [...vus.values()];
  }
  const versionDe = (p: Passage) => p.mot?.vs ?? version;
  function reference(p: Passage): string {
    if (p.mot) return referenceTexte(p.l, p.mot.c, [p.mot.w], p.mot.vs);
    const r = natifs(p, version);
    return referenceTexte(p.l, r[0][0], r.filter(([c]) => c === r[0][0]).map(([, v]) => v), version);
  }
  function texte(p: Passage): string {
    if (p.mot) return p.mot.t;
    const t = textes[`${version}.${p.l}`];
    return t ? natifs(p, version).map(([c, v]) => t[c - 1]?.[v - 1] ?? '').join(' ').trim() : '…';
  }

  const filtres = $derived.by(() => {
    const liste = tous.filter((p) => (vue === 'notes' ? !!p.note : !!p.k)
      && (!couleur || p.k === couleur) && (livre < 0 || p.l === livre) && (!meditesSeuls || estMedite(p)));
    // Les plus récents d'abord ; dans un livre choisi, l'ordre de la Bible.
    return livre < 0 ? [...liste].sort((a, b) => b.jour.localeCompare(a.jour)) : liste;
  });
  const livresMarques = $derived([...new Set(tous.map((p) => p.l))].sort((a, b) => a - b));
  let montres = $state(40);

  // ---- un passage
  let ouvert = $state<string | null>(null);
  const choisi = $derived(tous.find((p) => p.cle === ouvert) ?? null);
  let noteOuverte = $state<Passage | null>(null);
  let annulation = $state<{ message: string; defaire: () => void } | null>(null);
  function lire(p: Passage) {
    const [c, v] = depuisDarby('lsg', p.l, p.c, p.versets[0]);
    // Des mots surlignés ne se voient que dans leur version.
    const r = lireReglages();
    if (p.mot && (p.mot.vs === 'lsg' || p.mot.vs === 'darby') && r.version !== 'deux') ecrireReglages({ ...r, version: p.mot.vs });
    routeur.aller(adresse(p.l, c, String(v)));
  }
  const aPartager = (p: Passage) => `« ${texte(p)} »\n— ${reference(p)} (${versionDe(p) === 'darby' ? 'Darby' : 'Louis Segond'})${p.note ? `\n\n${p.note}` : ''}`;
  async function copier(p: Passage) {
    try { await navigator.clipboard.writeText(aPartager(p)); dire('Copié'); } catch { dire('Copie impossible sur cet appareil'); }
    ouvert = null;
  }
  async function partager(p: Passage) {
    if (!navigator.share) return copier(p);
    try { await navigator.share({ text: aPartager(p) }); } catch { /* envoi annulé */ }
    ouvert = null;
  }
  function retirer(p: Passage) {
    const defaire = instantane(p.l, p.versets.map((v): Ref => [p.c, v]));
    recolorer(p, null);
    annulation = { message: p.k ? 'Surlignage retiré' : 'Note supprimée', defaire };
    ouvert = null;
  }

  // ---- historique
  const journal = $derived((surveiller(), recentes(lectures())));
  /** Un seul jour, quand on vient de l'accueil. */
  const leJour = $derived(routeur.params.get('j'));
  const jours = $derived.by(() => {
    const m = new Map<string, Entree[]>();
    for (const e of journal) if (!leJour || e.j === leJour) m.set(e.j ?? '', [...(m.get(e.j ?? '') ?? []), e]);
    return [...m];
  });
  let joursMontres = $state(30);
  const dire_ = (j: string) => (j ? new Intl.DateTimeFormat('fr-CA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${j}T12:00:00`)) : 'Déjà lu avant');
  const heure = (h: number | null) => (h === null ? '' : `${Math.floor(h / 60)} h ${String(h % 60).padStart(2, '0')}`);
  const NOMS_VERSIONS: Record<string, string> = { lsg: 'Louis Segond', darby: 'Darby', 'lsg+darby': 'Les deux' };
  function retirerLecture(e: Entree) {
    const copie = { ...e, ch: [...e.ch] };
    if (e.ch.length === 1) retirerDe(e.id, ...e.ch[0]); else effacer(e.id);
    annulation = { message: 'Lecture retirée', defaire: () => remettre(copie) };
  }

  // Les pages du cahier de lecture de Luther Life (§19), s'il existe.
  const pagesCahier = $derived((surveiller(), livres().find((x) => /notes?.*lectures?\s+bibliques?/i.test(x.titre.normalize('NFD').replace(/[\u0300-\u036f]/g, '')))?.chapitres ?? []));

  let nomsOuverts = $state(false);
  const place = $derived((surveiller(), placeRetenue()));
  const changerVue = (v: Vue) => { montres = 40; couleur = null; routeur.definir('j', null); routeur.definir('vue', v === 'surlignages' ? null : v); };
</script>

<Coque titre="Mon cahier" surtitre="Bible" relief action={{ label: `Lire ${LIVRES[place.l].nom} ${place.c}`, onclick: () => routeur.aller(adresse(place.l, place.c)) }} onglets={onglets('cahier')}>
  <div class="clavier" style="--col: 3">
    {#each VUES as v (v.id)}<button type="button" class="touche basse" aria-pressed={vue === v.id} onclick={() => changerVue(v.id)}>{v.nom}</button>{/each}
  </div>

  {#if vue !== 'historique'}
    {#if tous.length}
      {#if vue === 'surlignages'}
        <div class="teintes" role="group" aria-label="Filtrer par couleur">
          <button type="button" class="puce" aria-pressed={!couleur} onclick={() => (couleur = null)}>Toutes</button>
          {#each COULEURS as c (c.id)}<button type="button" class="couleur" style:--s={c.hex} aria-pressed={couleur === c.id} aria-label={`Filtrer : ${nomCouleur(c.id, noms)}`} onclick={() => (couleur = couleur === c.id ? null : c.id)}></button>{/each}
        </div>
      {/if}
      <div class="filtres">
        <select class="champ" aria-label="Filtrer par livre" value={String(livre)} onchange={(e) => (livre = Number(e.currentTarget.value))}>
          <option value="-1">Tous les livres</option>
          {#each livresMarques as i (i)}<option value={String(i)}>{LIVRES[i].nom}</option>{/each}
        </select>
        <button type="button" class="puce" aria-pressed={meditesSeuls} onclick={() => (meditesSeuls = !meditesSeuls)}>Médités RDQD</button>
      </div>
    {/if}

    {#each filtres.slice(0, montres) as p (p.cle)}
      <button type="button" class="epaisse passage" onclick={() => (ouvert = p.cle)}>
        <span class="haut"><strong>{reference(p)}</strong>{#if p.k}<small><i style:background={hexDe(p.k)}></i>{nomCouleur(p.k, noms)}</small>{/if}</span>
        <span class="extrait"><TexteMarque texte={texte(p)} k={p.k} /></span>
        {#if p.note}<span class="note">{p.note}</span>{/if}
        {#if estMedite(p) || p.mot}<small>{[p.mot ? 'Quelques mots' : '', estMedite(p) ? 'Médité avec RDQD' : ''].filter(Boolean).join(' · ')}</small>{/if}
      </button>
    {:else}
      <p class="discret vide">
        {tous.length ? 'Rien avec ces filtres.' : vue === 'notes' ? 'Aucune note. Choisis un verset en lisant, puis « Note ».' : 'Aucun surlignage. Touche un verset en lisant, puis « Surligner ».'}
      </p>
    {/each}
    {#if filtres.length > montres}<button type="button" class="choix" onclick={() => (montres += 40)}>Voir plus ({filtres.length - montres})</button>{/if}

    {#if vue === 'surlignages'}
      <button type="button" class="choix" onclick={() => (nomsOuverts = true)}>Nommer mes couleurs</button>
    {:else if pagesCahier.length}
      <div class="titre-bloc"><h2>Notes durant mes lectures</h2><span>{pagesCahier.length} page{pagesCahier.length > 1 ? 's' : ''}</span></div>
      {#each [...pagesCahier].reverse().slice(0, 20) as n (n.id)}
        <a class="epaisse" href="/carnet"><strong>{titreChapitre(n)}</strong><br /><span class="discret">{dire_(n.jour)}</span></a>
      {/each}
    {/if}
  {:else}
    {#if leJour}<button type="button" class="choix" onclick={() => routeur.definir('j', null)}>Tous les jours</button>{/if}
    {#each jours.slice(0, joursMontres) as [j, es] (j)}
      <div class="titre-bloc"><h2 class="jour-nom">{dire_(j)}</h2></div>
      <section class="epaisse">
        {#each es as e (e.id)}
          {@const nom = resumeChapitres(e.ch)}
          <div class="lecture">
            <span><strong>{nom}</strong><small>{e.j ? [NOMS_VERSIONS[e.vs], heure(e.h)].filter(Boolean).join(' · ') : `${e.ch.length} chapitre${e.ch.length > 1 ? 's' : ''}`}</small></span>
            <button type="button" aria-label={`Retirer la lecture : ${nom}`} onclick={() => retirerLecture(e)}>✕</button>
          </div>
        {/each}
      </section>
    {:else}
      <p class="discret vide">{leJour ? `Aucun chapitre noté le ${dire_(leJour)}.` : 'Aucune lecture notée. En bas d’un chapitre, touche « Chapitre lu ».'}</p>
    {/each}
    {#if jours.length > joursMontres}<button type="button" class="choix" onclick={() => (joursMontres += 30)}>Voir les jours précédents</button>{/if}
  {/if}

  {#if annulation}<Annulable message={annulation.message} onannuler={annulation.defaire} onfini={() => (annulation = null)} />{/if}

  <Volet ouvert={!!choisi} onfermer={() => (ouvert = null)} label="Ce passage">
    {#if choisi}
      <h2>{reference(choisi)}</h2>
      <p class="citation"><TexteMarque texte={texte(choisi)} k={choisi.k} /></p>
      {#if choisi.note}<p class="note">{choisi.note}</p>{/if}
      <div class="teintes">
        {#each COULEURS as c (c.id)}<button type="button" class="couleur" style:--s={c.hex} aria-pressed={choisi.k === c.id} aria-label={`Passer en ${nomCouleur(c.id, noms).toLowerCase()}`} onclick={() => recolorer(choisi!, c.id)}></button>{/each}
      </div>
      <button type="button" class="choix fort" onclick={() => lire(choisi!)}>Ouvrir dans le texte</button>
      <button type="button" class="choix" onclick={() => { noteOuverte = choisi; ouvert = null; }}>{choisi.note ? 'Modifier la note' : 'Ajouter une note'}</button>
      <button type="button" class="choix" onclick={() => copier(choisi!)}>Copier</button>
      <button type="button" class="choix" onclick={() => partager(choisi!)}>Partager</button>
      {#each meds.get(choisi.l)?.get(`${choisi.c}.${choisi.versets[0]}`)?.slice(0, 3) ?? [] as id (id)}
        <button type="button" class="choix" onclick={() => routeur.aller(`/rdqd/page/${id}`)}>Ouvrir ma méditation RDQD</button>
      {/each}
      <button type="button" class="choix danger" onclick={() => retirer(choisi!)}>{choisi.k ? 'Retirer le surlignage' : 'Supprimer la note'}</button>
    {/if}
  </Volet>
  <NoteVolet ouvert={!!noteOuverte} titre={noteOuverte ? reference(noteOuverte) : ''} texte={noteOuverte?.note ?? ''} onfermer={() => (noteOuverte = null)}
    onenregistrer={(t) => { if (noteOuverte) noterRefs(noteOuverte.l, [[noteOuverte.c, noteOuverte.versets[0]]], t); noteOuverte = null; }} />
  <NomsCouleurs ouvert={nomsOuverts} onfermer={() => (nomsOuverts = false)} />
</Coque>

<style>
  .basse { min-height: 48px !important; }
  .teintes { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 12px; }
  .teintes .puce { min-height: 44px; }
  .filtres { display: flex; gap: 8px; margin-bottom: 18px; }
  .filtres select { flex: 1; min-width: 0; min-height: 46px; color: var(--encre); }
  .filtres .puce { min-height: 46px; flex: none; }
  .haut { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
  .haut strong, .lecture strong { font-size: 16px; }
  small { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--gris); }
  small i { width: 11px; height: 11px; border-radius: 6px; }
  .passage > span { display: block; }
  .passage .haut { display: flex; }
  .extrait { margin-top: 6px; font-family: var(--serif); font-size: 18px; line-height: 1.5; }
  .note { display: block; margin-top: 8px; padding-left: 10px; border-left: 2px solid var(--trait); font-size: 14px; color: var(--gris); white-space: pre-wrap; }
  .citation { font-family: var(--serif); font-size: 19px; line-height: 1.55; }
  .vide { padding: 24px 0; text-align: center; }
  .jour-nom { font-size: 19px !important; }
  .jour-nom::first-letter { text-transform: uppercase; }
  .lecture { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 52px; }
  .lecture + .lecture { border-top: 1px solid var(--trait); }
  .lecture > span { min-width: 0; overflow-wrap: anywhere; }
  .lecture small { display: block; }
  .lecture button { flex: none; width: 44px; height: 44px; background: none; border: 0; color: var(--gris); font-size: 16px; }
</style>
