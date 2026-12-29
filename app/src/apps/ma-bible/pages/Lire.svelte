<script lang="ts">
  // Lire (spec §38) : grand texte, Louis Segond, Darby ou les deux ; surligner, noter, compter le chapitre.
  import { tick, untrack } from 'svelte';
  import { LIVRES } from '@core/bible.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { chargerLivre, referenceTexte } from '../../../data/actions/bible.ts';
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { rencontres } from '../../rdqd/etat.svelte.ts';
  import { mediterPassage } from '../../rdqd/passage.ts';
  import Verset from '../composants/Verset.svelte';
  import BarreChrono from '../composants/BarreChrono.svelte';
  import Selection from '../composants/Selection.svelte';
  import Mots from '../composants/Mots.svelte';
  import NoteVolet from '../composants/NoteVolet.svelte';
  import NomsCouleurs from '../composants/NomsCouleurs.svelte';
  import Reglage from '../composants/Reglage.svelte';
  import ChoisirLivre from '../composants/ChoisirLivre.svelte';
  import Annulable from '../composants/Annulable.svelte';
  import { onglets } from '../onglets.ts';
  import { adresse, ecrireReglages, lireReglages, placeRetenue, retenirPlace, type Reglages } from '../reglages.ts';
  import { vueChapitre, type Choix, type Ligne } from '../noyau/vue-chapitre.ts';
  import { paragraphes, type DebutsLivre } from '../noyau/paragraphes.ts';
  import { chargerParagraphes } from '../paragraphes.ts';
  import { versDarby, type Ref } from '../noyau/numerotation.ts';
  import { bornes } from '../noyau/marquage.ts';
  import { medites } from '../noyau/medites.ts';
  import { compter, LIVRES_AT } from '../noyau/compteur.ts';
  import { effacer, lectures, noterLu } from '../journal.ts';
  import { etats, instantane, marqueDe, noterRefs, nomsCouleurs, surlignerMots, surlignerRefs, surveiller } from '../surlignages.ts';
  import { compteAilleurs, lecteur } from '../chrono.svelte.ts';
  import { garderHorsLigne } from '../horsligne.ts';

  // ---- où l'on est (l'adresse le dit ; sinon la place retenue)
  const depart = placeRetenue();
  const demande = (k: string) => { const n = Number(routeur.params.get(k)); return Number.isInteger(n) && n > 0 ? n : null; };
  const l = $derived(demande('l') !== null && demande('l')! <= 66 ? demande('l')! - 1 : depart.l);
  const c = $derived(Math.min(LIVRES[l].chapitres, demande('c') ?? (l === depart.l ? depart.c : 1)));
  const livre = $derived(LIVRES[l]);
  const titre = $derived(`${livre.nom} ${c}`);
  const testament = $derived(l >= 39 && l <= 42 ? `Évangile selon ${livre.nom}` : l < LIVRES_AT ? 'Ancien Testament' : 'Nouveau Testament');

  let reglages = $state(lireReglages());
  const regler = (p: Partial<Reglages>) => { reglages = { ...reglages, ...p }; ecrireReglages(reglages); };
  const VERSIONS_LUES: { id: Choix; nom: string }[] = [{ id: 'lsg', nom: 'Louis Segond' }, { id: 'darby', nom: 'Darby' }, { id: 'deux', nom: 'Les deux' }];

  // ---- le texte
  let textes = $state.raw<{ l: number; lsg?: string[][]; darby?: string[][] }>({ l: -1 });
  let erreur = $state(false);
  $effect(() => {
    const livreVoulu = l;
    let annule = false;
    erreur = false;
    for (const v of ['lsg', 'darby'] as const) {
      void chargerLivre(v, livreVoulu).then((t) => {
        if (annule) return;
        textes = { ...(untrack(() => textes).l === livreVoulu ? untrack(() => textes) : { l: livreVoulu }), [v]: t };
      }).catch(() => { if (!annule) erreur = true; });
    }
    return () => { annule = true; };
  });
  const pret = $derived(textes.l === l && (reglages.version === 'darby' ? !!textes.darby : reglages.version === 'lsg' ? !!textes.lsg : !!textes.lsg && !!textes.darby));
  const lignes = $derived(pret ? vueChapitre(reglages.version, l, c, textes) : []);
  // En une traduction, le texte suit ses paragraphes ; « Les deux » reste verset par verset, pour comparer.
  let decoupes = $state.raw<{ lsg?: DebutsLivre[] | null; darby?: DebutsLivre[] | null }>({});
  $effect(() => {
    for (const v of ['lsg', 'darby'] as const) void chargerParagraphes(v).then((d) => { decoupes = { ...untrack(() => decoupes), [v]: d }; });
  });
  const debuts = $derived((reglages.version !== 'deux' && decoupes[reglages.version]?.[l]?.length) ? decoupes[reglages.version]![l] : null);
  const blocs = $derived(paragraphes(lignes, debuts));

  // ---- surlignages, notes, méditations
  const tousEtats = $derived((surveiller(), etats()));
  const noms = $derived((surveiller(), nomsCouleurs()));
  const marque = (x: Ligne) => marqueDe(tousEtats, l, x.version, x.c, x.v, x.refs);
  const meds = $derived((surveiller(), medites(l, rencontres(), textes.l === l ? { lsg: textes.lsg, darby: textes.darby } : {})));
  const toutes = $derived((surveiller(), rencontres()));
  const idsDe = (x: Ligne): string[] => [...new Set(x.refs.flatMap((r) => meds.get(`${r}`.replace(',', '.')) ?? []))];
  /** La mention « Médité le… » se pose sur le premier verset de chaque passage. */
  const mentions = $derived.by(() => {
    const m = new Map<string, string[]>();
    let avant = '';
    for (const x of lignes) {
      const ids = idsDe(x), k = ids.join(' ');
      if (k && k !== avant) m.set(x.cle, ids);
      avant = k;
    }
    return m;
  });
  const jourCourt = (j: string) => new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long' }).format(new Date(`${j}T12:00:00`));
  const jourDe = (id: string) => jourCourt(toutes.find((r) => r.id === id)?.jour ?? aujourdhui());
  let listeMeditations = $state<string[] | null>(null);
  const ouvrirMeditation = (ids: string[]) => (ids.length === 1 ? routeur.aller(`/rdqd/page/${ids[0]}`) : (listeMeditations = ids));

  // ---- sélection
  let choisies = $state<string[]>([]);
  let sel = $state<{ ligne: Ligne; d: number; f: number } | null>(null);
  const parCle = $derived(new Map(lignes.flatMap((x) => (x.autre ? [[x.cle, x], [x.autre.cle, x.autre]] : [[x.cle, x]]) as [string, Ligne][])));
  const prises = $derived(lignes.filter((x) => choisies.includes(x.cle)));
  const refsPrises = $derived<Ref[]>(sel ? sel.ligne.refs : prises.flatMap((x) => x.refs));
  const vider = () => { choisies = []; sel = null; document.getSelection()?.removeAllRanges(); };

  /** « Jean 3:16-18 » avec les numéros de la version affichée. */
  function reference(ls: Ligne[]): string {
    const par = new Map<number, number[]>();
    for (const x of ls) par.set(x.c, [...(par.get(x.c) ?? []), x.v]);
    return [...par].map(([ch, vs]) => referenceTexte(l, ch, vs, 'lsg')).join(' ; ');
  }
  const titreSelection = $derived(sel ? `« ${sel.ligne.texte.slice(sel.d, sel.f)} »` : prises.length ? reference(prises) : '');
  const porteMarque = $derived(sel
    ? marque(sel.ligne).mots.some((m) => m.f > sel!.d && m.d < sel!.f)
    : prises.some((x) => { const m = marque(x), n = x.autre ? marque(x.autre) : null; return !!m.k || m.mots.length > 0 || !!n?.mots.length; }));

  let annulation = $state<{ message: string; defaire: () => void } | null>(null);

  function surligner(k: string | null) {
    const defaire = instantane(l, refsPrises);
    if (sel) surlignerMots(l, { version: sel.ligne.version, c: sel.ligne.c, v: sel.ligne.v, d: sel.d, f: sel.f, k }, sel.ligne.texte);
    else surlignerRefs(l, refsPrises, k);
    if (k) regler({ couleur: k });
    else annulation = { message: 'Surlignage retiré', defaire };
    vider();
  }

  function toucher(x: Ligne) {
    if (document.getSelection()?.isCollapsed === false) return;
    sel = null;
    if (reglages.surligneur) {
      const defaire = instantane(l, x.refs);
      const deja = !!marque(x).k;
      surlignerRefs(l, x.refs, deja ? null : reglages.couleur);
      if (deja) annulation = { message: 'Surlignage retiré', defaire };
      return;
    }
    choisies = choisies.includes(x.cle) ? choisies.filter((k) => k !== x.cle) : [...choisies, x.cle];
  }

  // La sélection de texte de l'iPhone, à l'intérieur d'un verset.
  function lireSelection() {
    const s = document.getSelection();
    if (!s || s.isCollapsed || !s.rangeCount) return;
    const r = s.getRangeAt(0);
    const zone = (n: Node) => (n.nodeType === 1 ? (n as Element) : n.parentElement)?.closest<HTMLElement>('[data-mots]') ?? null;
    const a = zone(r.startContainer), ligne = a && parCle.get(a.dataset.mots!);
    if (!a || !ligne) return;
    const avant = document.createRange();
    avant.selectNodeContents(a);
    avant.setEnd(r.startContainer, r.startOffset);
    const d = avant.toString().length;
    let f = ligne.texte.length;
    if (zone(r.endContainer) === a) { avant.setEnd(r.endContainer, r.endOffset); f = avant.toString().length; }
    const b = bornes(ligne.texte, d, f);
    if (b) { sel = { ligne, d: b[0], f: b[1] }; choisies = []; }
  }

  // ---- mots un à un
  let motsOuverts = $state(false);
  const choixMots = $derived(prises.length === 1 ? (prises[0].autre ? [prises[0], prises[0].autre] : [prises[0]]) : []);
  function surlignerLesMots(x: Ligne, d: number, f: number, k: string | null) {
    const defaire = instantane(l, x.refs);
    surlignerMots(l, { version: x.version, c: x.c, v: x.v, d, f, k }, x.texte);
    if (k) regler({ couleur: k });
    else annulation = { message: 'Surlignage des mots retiré', defaire };
    motsOuverts = false;
    vider();
  }

  // ---- note
  let noteOuverte = $state(false);
  const noteDeja = $derived(prises.length ? marque(prises[0]).notes.join('\n') : '');
  function enregistrerNote(t: string) {
    const refs = refsPrises;
    if (!refs.length) return;
    // Une note sur un surlignage : un passage sans couleur prend la dernière.
    if (t.trim() && !prises.some((x) => marque(x).k)) surlignerRefs(l, refs, reglages.couleur);
    if (!t.trim()) for (const r of refs) noterRefs(l, [r], '');
    else {
      for (const r of refs.slice(1)) noterRefs(l, [r], '');
      noterRefs(l, refs, t);
    }
    dire(t.trim() ? 'Note enregistrée' : 'Note supprimée');
    noteOuverte = false;
    vider();
  }

  // ---- copier, partager, méditer
  function texteAPartager(): string {
    if (sel) return `« ${sel.ligne.texte.slice(sel.d, sel.f)} »\n— ${reference([sel.ligne])} (${sel.ligne.version === 'lsg' ? 'Louis Segond' : 'Darby'})`;
    const bloc = (ls: Ligne[], nom: string) => `« ${ls.map((x) => x.texte).join(' ')} »\n— ${reference(ls)} (${nom})`;
    const autres = prises.flatMap((x) => x.autre ?? []);
    return [bloc(prises, prises[0]?.version === 'darby' ? 'Darby' : 'Louis Segond'), ...(autres.length ? [bloc(autres, 'Darby')] : [])].join('\n\n');
  }
  async function copier(t = texteAPartager()) {
    try { await navigator.clipboard.writeText(t); dire('Copié'); } catch { dire('Copie impossible sur cet appareil'); }
    vider();
  }
  async function partager() {
    const t = texteAPartager();
    if (!navigator.share) return copier(t);
    try { await navigator.share({ text: t }); } catch { /* envoi annulé */ }
    vider();
  }
  async function mediter() {
    const premier = sel?.ligne ?? prises[0];
    if (!premier) return;
    const memes = sel ? [premier] : prises.filter((x) => x.c === premier.c);
    lecteur.solder();
    try {
      const id = await mediterPassage({ l, c: premier.c, de: Math.min(...memes.map((x) => x.v)), a: Math.max(...memes.map((x) => x.v)), version: premier.version });
      vider();
      routeur.aller('/rdqd/rencontre');
      routeur.aller(`/rdqd/rencontre?v=${id}`);
    } catch { dire('Le texte n’a pas pu être chargé'); }
  }

  // ---- chapitres, compteur
  const journal = $derived((surveiller(), lectures()));
  const bilan = $derived(compter(journal, aujourdhui()));
  const fois = $derived(bilan.fois.get(`${l}.${c}`) ?? 0);
  const luAujourdhui = $derived(journal.some((e) => e.j === aujourdhui() && e.ch.some(([x, y]) => x === l && y === c)));
  const suivant = $derived(c < livre.chapitres ? { l, c: c + 1 } : l < 65 ? { l: l + 1, c: 1 } : null);
  const precedent = $derived(c > 1 ? { l, c: c - 1 } : l > 0 ? { l: l - 1, c: LIVRES[l - 1].chapitres } : null);
  const nomDe = (p: { l: number; c: number }) => `${LIVRES[p.l].nom} ${p.c}`;
  function aller(p: { l: number; c: number } | null) {
    if (p) routeur.aller(adresse(p.l, p.c), true);
  }
  function noter(puisSuivant: boolean) {
    const ici = { l, c }, nom = titre;
    const id = noterLu(l, c, reglages.version === 'deux' ? 'lsg+darby' : reglages.version);
    if (puisSuivant) aller(suivant);
    annulation = { message: `${nom} noté comme lu`, defaire: () => { effacer(id); aller(ici); } };
  }
  const action = $derived(
    !luAujourdhui ? { label: suivant ? 'Chapitre lu, au suivant' : 'Chapitre lu', onclick: () => noter(true), desactive: !pret }
    : suivant ? { label: 'Chapitre suivant', onclick: () => aller(suivant) }
    : { label: 'Les 66 livres', onclick: () => routeur.aller('/ma-bible/livres') }
  );

  // ---- à la bonne hauteur, et retenir où l'on est
  let racine = $state<HTMLElement>();
  /** Une fois le texte défilé, le signet s'efface pour ne rien couvrir. */
  let descendu = $state(false);
  $effect(() => {
    const defile = racine?.closest('.defile');
    if (!defile) return;
    const voir = () => (descendu = defile.scrollTop > 24);
    voir();
    defile.addEventListener('scroll', voir, { passive: true });
    return () => defile.removeEventListener('scroll', voir);
  });
  let visee = $state('');
  let pose = '';
  $effect(() => {
    const k = `${l}.${c}`;
    untrack(() => { vider(); visee = ''; retenirPlace(l, c, depart.l === l && depart.c === c && !pose ? depart.cle : ''); });
    return () => { void k; };
  });
  $effect(() => {
    const k = `${l}.${c}`;
    if (!racine || !lignes.length || pose === k) return;
    const premiereFois = !pose;
    pose = k;
    untrack(() => {
      const v = demande('v');
      const cibles = v ? new Set(versDarby('lsg', l, c, v).map(String)) : null;
      const cible = cibles ? lignes.find((x) => x.refs.some((r) => cibles.has(String(r))))?.cle : premiereFois && depart.l === l && depart.c === c ? depart.cle : '';
      visee = v ? cible ?? '' : '';
      void tick().then(() => {
        const el = cible ? racine?.querySelector(`[data-cle="${cible}"]`) : null;
        if (el) el.scrollIntoView({ block: v ? 'center' : 'start' });
        else racine?.closest('.defile')?.scrollTo({ top: 0 });
        if (cible) retenirPlace(l, c, cible);
      });
    });
  });
  $effect(() => {
    const defile = racine?.closest('.defile');
    if (!defile) return;
    let minuterie: ReturnType<typeof setTimeout> | null = null;
    const noterPlace = () => {
      minuterie = null;
      const haut = defile.getBoundingClientRect().top;
      const vue = defile.scrollTop < 60 ? null : [...defile.querySelectorAll<HTMLElement>('[data-cle]')].find((e) => e.getBoundingClientRect().bottom > haut + 96);
      retenirPlace(l, c, vue?.dataset.cle ?? '');
    };
    const bouge = () => { minuterie ??= setTimeout(noterPlace, 400); };
    defile.addEventListener('scroll', bouge, { passive: true });
    return () => { defile.removeEventListener('scroll', bouge); if (minuterie) clearTimeout(minuterie); };
  });

  // Glisser à gauche ou à droite : chapitre suivant ou précédent.
  let doigt: { x: number; y: number; t: number } | null = null;
  const poser = (e: TouchEvent) => { doigt = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null; };
  function lever(e: TouchEvent) {
    if (!doigt || document.getSelection()?.isCollapsed === false) return;
    const dx = e.changedTouches[0].clientX - doigt.x, dy = e.changedTouches[0].clientY - doigt.y;
    // Les bords restent au geste « retour » de l'iPhone.
    if (Date.now() - doigt.t < 600 && Math.abs(dx) > 90 && Math.abs(dy) < 40 && doigt.x > 30 && doigt.x < window.innerWidth - 30) aller(dx < 0 ? suivant : precedent);
    doigt = null;
  }

  $effect(() => untrack(() => lecteur.ouvrir()));
  $effect(() => { const k = `${l}.${c}`; untrack(() => lecteur.ouvrirChapitre(k)); });
  const ailleurs = $derived((surveiller(), compteAilleurs()));
  $effect(() => { const t = setTimeout(() => void garderHorsLigne(), 2500); return () => clearTimeout(t); });

  // ---- volets
  let choisirOuvert = $state(false);
  let reglageOuvert = $state(false);
  let nomsOuverts = $state(false);
</script>

<svelte:document onselectionchange={lireSelection} />

<Coque {titre} relief {action} ruban={!descendu} onglets={onglets('lire')}>
  <span class="lire-propre" hidden></span>
  <div class="page" class:avec-barre={choisies.length > 0 || !!sel} bind:this={racine}>
    <header class="tete">
      <p class="rubrique">{testament}</p>
      <h1><button type="button" aria-label="Choisir un livre et un chapitre" onclick={() => (choisirOuvert = true)}>{titre} <span aria-hidden="true">▾</span></button></h1>
    </header>
    <div class="versions">
      {#each VERSIONS_LUES as v (v.id)}<button type="button" class="version" aria-pressed={reglages.version === v.id} onclick={() => { vider(); regler({ version: v.id }); }}>{v.nom}</button>{/each}
      <button type="button" class="version aa" aria-label="Réglages de lecture" onclick={() => (reglageOuvert = true)}>Aa</button>
    </div>
    <BarreChrono />
    {#if reglages.surligneur}
      <button type="button" class="surligneur" onclick={() => regler({ surligneur: false })}>Surligneur allumé : touche un verset · Éteindre</button>
    {/if}

    {#if erreur && !pret}
      <p class="discret info">Ce livre n’est pas encore sur cet appareil et la connexion manque. Réessaie une fois en ligne : il restera ensuite lisible sans réseau.</p>
    {:else if !pret}
      <p class="discret info" aria-busy="true">Chargement du texte…</p>
    {:else}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div class="texte" style:font-size={`${reglages.taille}px`} ontouchstart={poser} ontouchend={lever}>
        {#each blocs as bloc (bloc[0].cle)}
          {#each bloc as x (x.cle)}
            {#if mentions.has(x.cle)}
              {@const ids = mentions.get(x.cle)!}
              <button type="button" class="medite" onclick={() => ouvrirMeditation(ids)}>{ids.length > 1 ? `Médité ${ids.length} fois, le ${jourDe(ids[0])}` : `Médité le ${jourDe(ids[0])}`} ›</button>
            {/if}
          {/each}
          {#if debuts}
            <p class="para" class:trait={bloc.some((x) => idsDe(x).length > 0)}>
              {#each bloc as x (x.cle)}
                <span class="vl" class:pris={choisies.includes(x.cle)} class:visee={visee === x.cle} data-cle={x.cle}><Verset enLigne ligne={x} marque={marque(x)} pris={choisies.includes(x.cle)} ontoucher={() => toucher(x)} /></span>{' '}
              {/each}
            </p>
            {#each bloc.filter((x) => marque(x).notes.length) as x (x.cle)}<p class="note-para"><b>{x.numero}</b> <span class="texte-note">{marque(x).notes.join(' ')}</span></p>{/each}
          {:else}
            {#each bloc as x (x.cle)}
              <div class="ligne" class:pris={choisies.includes(x.cle)} class:trait={idsDe(x).length > 0} class:double={reglages.version === 'deux'} class:visee={visee === x.cle} data-cle={x.cle}>
                <Verset ligne={x} marque={marque(x)} pris={choisies.includes(x.cle)} etiquette={reglages.version === 'deux' ? 'Segond' : ''} ontoucher={() => toucher(x)} />
                {#if x.autre}<Verset ligne={x.autre} marque={marque(x.autre)} pris={choisies.includes(x.cle)} etiquette="Darby" second ontoucher={() => toucher(x)} />{/if}
              </div>
            {/each}
          {/if}
        {/each}
      </div>

      <div class="pied">
        <button type="button" class="rond" aria-label="Chapitre précédent" disabled={!precedent} onclick={() => aller(precedent)}>‹</button>
        <p class="discret">
          {#if fois}{titre} : lu {fois} fois{:else}Pas encore noté comme lu{/if}
          {#if ailleurs}<br />Temps compté dans {ailleurs}{/if}
        </p>
        <button type="button" class="rond" aria-label="Chapitre suivant" disabled={!suivant} onclick={() => aller(suivant)}>›</button>
      </div>
      {#if luAujourdhui}<button type="button" class="lien encore" onclick={() => noter(false)}>Lu aujourd’hui ✓ · Compter une relecture</button>{/if}
    {/if}
  </div>

  {#if sel || prises.length}
    <Selection titre={titreSelection} couleur={reglages.couleur} {noms} marque={porteMarque} mots={!!sel} onsurligner={surligner}
      onmots={choixMots.length ? () => (motsOuverts = true) : null} onnote={sel ? null : () => (noteOuverte = true)}
      oncopier={() => copier()} onpartager={partager} onmediter={mediter} onfermer={vider} />
  {:else if annulation}
    <Annulable message={annulation.message} onannuler={annulation.defaire} onfini={() => (annulation = null)} />
  {/if}

  <ChoisirLivre ouvert={choisirOuvert} {l} {c} fois={bilan.fois} onfermer={() => (choisirOuvert = false)} onchoisir={(a, b) => { choisirOuvert = false; aller({ l: a, c: b }); }} />
  <Reglage ouvert={reglageOuvert} {reglages} changer={regler} onfermer={() => (reglageOuvert = false)} onnommer={() => { reglageOuvert = false; nomsOuverts = true; }} />
  <NomsCouleurs ouvert={nomsOuverts} onfermer={() => (nomsOuverts = false)} />
  <Mots ouvert={motsOuverts} titre={reference(prises)} choix={choixMots} deja={(x) => marque(x).mots} couleur={reglages.couleur} {noms} onsurligner={surlignerLesMots} onfermer={() => (motsOuverts = false)} />
  <NoteVolet ouvert={noteOuverte} titre={reference(prises)} texte={noteDeja} onenregistrer={enregistrerNote} onfermer={() => (noteOuverte = false)} />
  <Volet ouvert={!!listeMeditations} onfermer={() => (listeMeditations = null)} label="Méditations">
    <h2>Médité avec RDQD</h2>
    {#each listeMeditations ?? [] as id (id)}<button type="button" class="choix" onclick={() => { listeMeditations = null; routeur.aller(`/rdqd/page/${id}`); }}>Le {jourDe(id)}</button>{/each}
  </Volet>
</Coque>

<style>
  .page { padding-bottom: 8px; }
  .page.avec-barre { padding-bottom: 260px; }
  .tete { margin: -20px 0 14px; padding-right: 40px; }
  .tete h1 { margin-top: 6px; }
  .tete h1 button { min-height: 44px; padding: 0; background: none; border: 0; font: inherit; font-size: 38px; line-height: 1.08; color: var(--encre); text-align: left; }
  .tete h1 span { font-size: 20px; color: var(--gris); vertical-align: 0.2em; }
  .versions { display: flex; gap: 8px; margin-bottom: 18px; }
  .version { flex: 1; min-width: 0; min-height: 46px; padding: 0 4px; border-radius: 14px; border: 1px solid var(--r-bord); background: var(--r-touche); box-shadow: 0 5px 0 var(--r-tranche); color: var(--encre); font-size: 13px; font-weight: 600; }
  .version[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); box-shadow: 0 5px 0 var(--r-tranche-inv); }
  .aa { flex: 0 0 50px; font-family: var(--serif); font-size: 19px; }
  .surligneur { width: 100%; min-height: 44px; margin-bottom: 12px; border-radius: 12px; border: 1px dashed var(--encre); background: none; color: var(--encre); font-size: 13px; font-weight: 600; }
  .info { padding: 40px 0; text-align: center; }
  .texte { font-family: var(--serif); line-height: 1.65; }
  .ligne { padding: 0.3em 0; scroll-margin-top: 96px; }
  .para { margin: 0 0 0.85em; }
  .para.trait { border-left: 2px solid var(--gris); margin-left: -12px; padding-left: 10px; }
  .vl { scroll-margin-top: 96px; }
  .vl.pris { background: var(--r-touche); box-shadow: 0 0 0 1px var(--r-bord); border-radius: 4px; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
  .vl.visee { outline: 2px solid var(--rouge); outline-offset: 2px; border-radius: 4px; }
  .note-para { margin: -0.4em 0 0.85em; padding-left: 10px; border-left: 2px solid var(--trait); font-family: var(--sans); font-size: 14px; line-height: 1.45; color: var(--gris); white-space: pre-wrap; }
  .note-para b { color: var(--encre); margin-right: 4px; }
  .ligne.trait { border-left: 2px solid var(--gris); margin-left: -12px; padding-left: 10px; }
  .ligne.double { margin-bottom: 12px; padding: 12px 14px; border-radius: 18px; border: 1px solid var(--r-bord); background: var(--r-carte); box-shadow: 0 5px 0 var(--r-tranche); }
  .ligne.pris { margin-left: -12px; margin-right: -12px; padding: 0.4em 12px; border-radius: 16px; background: var(--r-touche); box-shadow: 0 5px 0 var(--r-tranche); }
  .ligne.double.pris { margin-left: 0; margin-right: 0; padding: 12px 14px; border-color: var(--encre); }
  .ligne.visee { outline: 2px solid var(--rouge); outline-offset: 2px; border-radius: 12px; }
  .medite { min-height: 40px; padding: 0 2px; background: none; border: 0; font-family: var(--sans); font-size: 13px; font-weight: 700; color: var(--gris); }
  .pied { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 26px; }
  .pied p { text-align: center; }
  .encore { display: block; margin: 6px auto 0; min-height: 44px; }
  /* La page a son propre en-tête. */
  :global(.mabible .signet.coque:has(.lire-propre) .defile > header) { display: none; }
  /* Le texte défilé s'arrête sous la barre d'état. */
  :global(.mabible .signet.coque:has(.lire-propre) .defile) { margin-top: var(--haut-sûr); padding-top: 14px; }
  :global(.mabible .signet.coque:has(.lire-propre) .defile > main) { padding-top: 20px; }
</style>
