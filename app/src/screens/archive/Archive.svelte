<script lang="ts">
  import { HEURE_RAPPORT_DEFAUT } from '@core/defauts.ts';
  // Archive (planches Archive, ArchiveRapports, JourArchive) : les sous-projets accomplis, « pierres de mémorial »
  // (1 Samuel 7:12), et les récapitulatifs des rapports.
  import EcranPage from '../../ui/EcranPage.svelte';
  import Segment from '../../ui/Segment.svelte';
  import { couleurRubrique } from '../../ui/couleurs.ts';
  import { theme } from '../../ui/theme.svelte.ts';
  import { routeur } from '../../routeur.svelte.ts';
  import { magasin } from '../../data/magasin.svelte.ts';
  import { aujourdhui, maintenantLocal } from '../../data/temps.svelte.ts';
  import { COULEUR_SANS_PROJET, profil } from '../../data/requetes.ts';
  import { ajouterJours, dernierDuMois, lundiDe, moisDe, moisSuivant, premierDuMois } from '@core/dates.ts';
  import { preparer } from '../rapports/calcul.ts';
  import { donneesRapport, premierJour } from '../rapports/donnees.ts';
  import { calculerJours, formatPct, pctJours } from '../rapports/syntheses.ts';
  import { libelleJourCourt, libelleMois, libelleSemaine } from '../rapports/periodes.ts';
  import Icone from '../../ui/Icone.svelte';
  import Cairn from './Cairn.svelte';
  import { moisValide } from '../fil/navigation.ts';
  import { dureeMin } from '../fil/format.ts';
  import { accomplis, filtrerAccomplis, groupesParMois, joursPris, nonEnvoyes, serieEnvoyes, statsAccomplis } from './accomplis.ts';
  import { niveau } from '../rapports/syntheses.ts';

  let { params: _ = {} }: { params?: Record<string, string> } = $props();

  type Onglet = 'accomplis' | 'rapports';
  const onglet = $derived<Onglet>(routeur.params.get('onglet') === 'rapports' ? 'rapports' : 'accomplis');

  // ------------------------------------------------------------------ accomplis
  const liste = $derived(accomplis(magasin.lignes));
  const stats = $derived(statsAccomplis(liste));
  let recherche = $state('');
  let rubriqueId = $state<string | null>(null);
  let recent = $state(true);
  const visibles = $derived(filtrerAccomplis(liste, { q: recherche, rubriqueId, recent }));
  const groupes = $derived(groupesParMois(visibles));
  const depuis = $derived(liste.length ? liste[liste.length - 1].jour.slice(0, 4) : aujourdhui().slice(0, 4));
  const plusLong = $derived(stats.plusLong ? joursPris(stats.plusLong) : null);
  /** Un caillou par sous-projet accompli (jusqu'à 36), à la couleur de sa rubrique : le mémorial d'un coup d'œil. */
  const cailloux = $derived(liste.slice(0, 36).map((a) => couleurRubrique(a.rubrique?.couleur ?? COULEUR_SANS_PROJET, theme.mode)));
  const dureeTexte = (j: number | null) => (j == null ? '' : j === 0 ? 'le jour même' : `en ${j} jour${j > 1 ? 's' : ''}`);

  // ------------------------------------------------------------------ rapports
  const auj = $derived(aujourdhui());
  // Le rapport du jour n'existe qu'à partir de l'heure du rapport : avant, la journée en cours n'est pas comptée.
  const minutesRapport = $derived.by(() => { const [h, m] = (profil()?.heure_rapport ?? HEURE_RAPPORT_DEFAUT).split(':').map(Number); return (h || 0) * 60 + (m || 0); });
  const dernierJour = $derived(maintenantLocal().minutes < minutesRapport ? ajouterJours(auj, -1) : auj);
  const d = $derived(onglet === 'rapports' ? donneesRapport() : null);
  const prep = $derived(d ? preparer(d) : []);
  const debut = $derived(premierJour(auj));
  const envoyes = $derived(new Set(magasin.lignes.rapports.filter((r) => r.envoye_a).map((r) => r.jour)));
  const moisDefaut = $derived(moisDe(debut) < moisDe(auj) ? moisDe(ajouterJours(premierDuMois(moisDe(auj)), -1)) : moisDe(auj));
  const moisVedette = $derived.by(() => { const m = moisValide(routeur.params.get('mois')); return m && m >= moisDe(debut) && m <= moisDe(dernierJour) ? m : moisDefaut; });
  const moisPrecedent = $derived(moisVedette > moisDe(debut) ? ajouterJours(premierDuMois(moisVedette), -1).slice(0, 7) : null);
  const moisSuiv = $derived(moisVedette < moisDe(dernierJour) ? moisSuivant(moisVedette) : null);
  const allerMois = (m: string | null) => { if (m) routeur.definir('mois', m === moisDefaut ? null : m); };
  const veille = (j: string) => ajouterJours(j, -1);
  const serie = $derived(serieEnvoyes(envoyes, dernierJour, debut, veille));
  const manquants = $derived(nonEnvoyes(envoyes, dernierJour, debut, veille, 14));
  const premierLundiVide = $derived(((new Date(premierDuMois(moisVedette) + 'T12:00:00Z').getUTCDay() + 6) % 7));
  const lienJour = (j: string) => `/rapports?jour=${j}`;
  const joursMois = $derived(d ? calculerJours(prep, d, premierDuMois(moisVedette), dernierDuMois(moisVedette), auj).filter((j) => !j.futur && j.jour >= debut && j.jour <= dernierJour) : []);
  const semaines = $derived.by(() => {
    if (!d) return [];
    const res = [];
    for (let l = lundiDe(dernierJour); l >= lundiDe(debut) && res.length < 4; l = ajouterJours(l, -7)) {
      const jours = calculerJours(prep, d, l, ajouterJours(l, 6), auj).filter((j) => !j.futur && j.jour >= debut && j.jour <= dernierJour);
      if (!jours.length) continue;
      res.push({ lundi: l, jours, envoyes: jours.filter((j) => envoyes.has(j.jour)).length, pct: pctJours(jours) });
    }
    return res;
  });
  const envoyesDuMois = $derived(joursMois.filter((j) => envoyes.has(j.jour)).length);
  const meilleur = $derived(joursMois.filter((j) => j.comptes > 0).reduce<typeof joursMois[number] | null>((m, j) => (!m || j.atteints / j.comptes > m.atteints / m.comptes ? j : m), null));
  const pctMois = $derived(pctJours(joursMois));
  const parJour = $derived(new Map(joursMois.map((j) => [j.jour, j])));
  const joursDuMois = $derived(Array.from({ length: +dernierDuMois(moisVedette).slice(8) }, (_, i) => `${moisVedette}-${String(i + 1).padStart(2, '0')}`));
  const classe = (j: string) => { const c = parJour.get(j); return c && c.comptes ? niveau(c.atteints / c.comptes) : null; };
  const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
</script>

<EcranPage gap={18}>
  <div class="tete">
    <h1 class="titre">Archive</h1>
  </div>

  <Segment options={[{ valeur: 'accomplis', label: 'Accomplis' }, { valeur: 'rapports', label: 'Rapports' }]} valeur={onglet}
    onchoisir={(v) => routeur.definir('onglet', v === 'accomplis' ? null : v)} hauteur={40} ample />

  {#if onglet === 'accomplis'}
    <div class="accomplis">
      <section class="memorial" aria-label="Mémorial">
        <div class="halo" aria-hidden="true"></div>
        <div class="cairn-zone"><Cairn couleurs={cailloux} total={stats.total} /></div>
        <div class="m-compte"><span class="gros serif">{stats.total}</span><span class="m-txt">pierre{stats.total > 1 ? 's' : ''} de mémorial</span></div>
        <p class="serif verset">« Jusqu’ici l’Éternel nous a secourus. » <small>1 Samuel 7:12</small></p>
        {#if liste.length}
          <div class="m-stats">
            <span class="puce-stat"><b>{stats.rubriques}</b><small>rubrique{stats.rubriques > 1 ? 's' : ''}</small></span>
            {#if stats.moyenneJours != null}<span class="puce-stat"><b>{stats.moyenneJours} j</b><small>en moyenne</small></span>{/if}
            {#if plusLong != null && stats.plusLong}<span class="puce-stat"><b>{plusLong} j</b><small>le plus long</small></span>{/if}
          </div>
        {/if}
      </section>

      {#if liste.length > 1}
        <div class="outils">
          <label class="recherche"><Icone nom="recherche" taille={16} trait={2.2} /><input type="search" placeholder="Chercher un accompli…" aria-label="Chercher dans les accomplis" bind:value={recherche} /></label>
          <button type="button" class="tri" aria-label="Ordre : {recent ? 'du plus récent' : 'du plus ancien'}" onclick={() => (recent = !recent)}>{recent ? '↓ Récents' : '↑ Anciens'}</button>
        </div>
        {#if stats.parRubrique.length > 1}
          <div class="filtres" role="group" aria-label="Rubriques">
            <button type="button" class:on={rubriqueId === null} onclick={() => (rubriqueId = null)}>Tous · {liste.length}</button>
            {#each stats.parRubrique as r (r.id)}
              <button type="button" class:on={rubriqueId === r.id} onclick={() => (rubriqueId = rubriqueId === r.id ? null : r.id)}><i style:background={couleurRubrique(r.couleur ?? COULEUR_SANS_PROJET, theme.mode)}></i>{r.nom.replace(/^M[ae]s? /, '')} · {r.n}</button>
            {/each}
          </div>
        {/if}
      {/if}

      {#if !liste.length}
        <div class="vide-carte">
          <span class="serif premiere">Ta première pierre viendra.</span>
          <span class="muted meta">Chaque sous-projet validé s’ajoute ici, avec son document signé. Une pierre à la fois.</span>
        </div>
      {:else if !visibles.length}
        <div class="vide-carte"><span class="serif premiere">Aucune pierre ne correspond.</span><button type="button" class="lien" onclick={() => { recherche = ''; rubriqueId = null; }}>Effacer la recherche</button></div>
      {/if}

      {#each groupes as g (g.mois)}
        <section class="mois-bloc" aria-label={libelleMois(g.mois)}>
          <h2 class="mois"><span class="serif">{libelleMois(g.mois)}</span><span class="nb">{g.items.length}</span><span class="fil-m"></span></h2>
          {#each g.items as a (a.sp.id)}
            {@const j = joursPris(a)}
            {@const col = couleurRubrique(a.rubrique?.couleur ?? COULEUR_SANS_PROJET, theme.mode)}
            <article class="pierre" style:--c={col}>
              <a class="lisere" href="/projets/sous-projet/{a.sp.id}" aria-label={a.sp.nom}>
                <span class="caillou"></span>
                <span class="textes">
                  <span class="nom">{a.sp.nom}</span>
                  <span class="meta">{a.projet?.nom ?? 'Sans projet'}{a.rubrique ? ` · ${a.rubrique.nom}` : ''}</span>
                  {#if a.sp.bilan?.trim()}<span class="bilan serif">« {a.sp.bilan.trim().slice(0, 140)}{a.sp.bilan.trim().length > 140 ? '…' : ''} »</span>{/if}
                </span>
              </a>
              <div class="pied-p">
                <span class="chip">Signé le {libelleJourCourt(a.jour)}</span>
                {#if j != null}<span class="chip duree">{dureeTexte(j)}</span>{/if}
                <span class="grow"></span>
                <a class="pdf" href="/projets/sous-projet/{a.sp.id}?onglet=document" aria-label="Ouvrir le PDF signé de {a.sp.nom}"><Icone nom="rapports" taille={15} trait={2} /> PDF</a>
              </div>
            </article>
          {/each}
        </section>
      {/each}
    </div>
  {:else}
    <div class="rapports">
      <section class="vedette" aria-label="Rapport mensuel">
        <div class="v-tete">
          <button type="button" class="fleche" aria-label="Mois précédent" disabled={!moisPrecedent} onclick={() => allerMois(moisPrecedent)}><Icone nom="retour" taille={16} trait={2.2} /></button>
          <a class="v-titre" href="/rapports?onglet=mois&jour={premierDuMois(moisVedette)}"><span class="sur">Rapport mensuel</span><span class="grand serif">{libelleMois(moisVedette)}</span></a>
          <button type="button" class="fleche" aria-label="Mois suivant" disabled={!moisSuiv} onclick={() => allerMois(moisSuiv)}><Icone nom="suivant" taille={16} trait={2.2} /></button>
        </div>
        <div class="v-corps">
          <div class="anneau" role="img" aria-label="Points atteints : {pctMois == null ? 'aucun rapport' : pctMois + ' %'}">
            <svg viewBox="0 0 100 100" width="104" height="104"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--piste, rgba(255,255,255,.1))" stroke-width="9" />{#if pctMois}<circle cx="50" cy="50" r="42" fill="none" stroke="var(--bon)" stroke-width="9" stroke-linecap="round" stroke-dasharray="{(pctMois ?? 0) * 2.639} 264" transform="rotate(-90 50 50)" />{/if}</svg>
            <span class="pct serif">{pctMois == null ? '—' : pctMois}<small>{pctMois == null ? '' : '%'}</small></span>
          </div>
          <ul class="v-faits">
            <li><b>{joursMois.length}</b><span>rapport{joursMois.length > 1 ? 's' : ''}</span></li>
            <li><b>{envoyesDuMois}</b><span>envoyé{envoyesDuMois > 1 ? 's' : ''}</span></li>
            <li><b>{serie}</b><span>jour{serie > 1 ? 's' : ''} d’affilée avec rapport envoyé</span></li>
          </ul>
        </div>
        <div class="chaleur" role="grid" aria-label="Jours du mois">
          {#each ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as l, i (i)}<span class="lj">{l}</span>{/each}
          {#each { length: premierLundiVide } as _, i (i)}<span></span>{/each}
          {#each joursDuMois as j (j)}
            {@const n = classe(j)}
            {#if n === null}<span class="cel" class:futur={j > dernierJour} aria-hidden="true">{+j.slice(8)}</span>
            {:else}<a class="cel n{n}" class:envoye={envoyes.has(j)} href={lienJour(j)} aria-label="Rapport du {libelleJourCourt(j)}{envoyes.has(j) ? ', envoyé' : ''}">{+j.slice(8)}</a>{/if}
          {/each}
        </div>
        <div class="legende-chaleur"><span><i class="n0"></i>rien</span><span><i class="n1"></i>commencé</span><span><i class="n2"></i>bien avancé</span><span><i class="n3"></i>atteint</span><span><i class="pt"></i>envoyé</span></div>
      </section>

      {#if meilleur}<div class="meilleur"><span class="muted">Meilleur jour du mois</span><a href={lienJour(meilleur.jour)}>{libelleJourCourt(meilleur.jour)} · {meilleur.atteints}/{meilleur.comptes} points</a></div>{/if}

      {#if manquants.length}
        <div class="manquants">
          <div class="m-tete"><span class="fort">À envoyer</span><span class="nb">{manquants.length}</span></div>
          <span class="muted petit">Jours sans rapport envoyé (14 derniers jours). Touche un jour pour l’ouvrir et l’envoyer.</span>
          <div class="puces">{#each manquants as j (j)}<a class="puce" href={lienJour(j)}>{libelleJourCourt(j)}</a>{/each}</div>
        </div>
      {/if}

      {#if !semaines.length}
        <div class="vide-carte">
          <span class="serif premiere">Ton premier rapport arrive ce soir.</span>
          <span class="muted meta">Il se prépare tout seul à {profil()?.heure_rapport ?? HEURE_RAPPORT_DEFAUT}, à partir de tes saisies du jour.</span>
        </div>
      {:else}
        <h2 class="mois"><span class="serif">Dernières semaines</span><span class="fil-m"></span></h2>
        <div class="liste">
          {#each semaines as s (s.lundi)}
            <a class="semaine" href="/rapports?onglet=semaine&jour={s.lundi}">
              <span class="textes"><span class="fort">{libelleSemaine(s.lundi)}</span><span class="muted petit">{pluriel(s.jours.length, 'rapport')} · {pluriel(s.envoyes, 'envoyé')}</span></span>
              <span class="mini" aria-hidden="true">{#each s.jours as j (j.jour)}<i class="n{j.comptes ? niveau(j.atteints / j.comptes) : 0}"></i>{/each}</span>
              <span class="mono pc">{formatPct(s.pct)}</span>
            </a>
          {/each}
        </div>
      {/if}
      <a class="tous" href="/rapports/archives">Voir tous les rapports quotidiens</a>
    </div>
  {/if}
</EcranPage>

<style>
  .tete { padding-top: 4px; }
  h1 { font-size: 34px; line-height: normal; }
  .accomplis, .rapports { display: flex; flex-direction: column; gap: 14px; }
  /* Mémorial : le cairn */
  .memorial { position: relative; overflow: hidden; border-radius: 28px; padding: 22px 18px 18px; border: 1px solid var(--ligne); background: linear-gradient(180deg, color-mix(in srgb, var(--accent-encre) 10%, var(--surface)), var(--surface) 70%); display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
  .halo { position: absolute; left: 50%; top: -30px; width: 280px; height: 220px; transform: translateX(-50%); background: radial-gradient(closest-side, color-mix(in srgb, var(--accent-encre) 28%, transparent), transparent); pointer-events: none; }
  .cairn-zone { position: relative; min-height: 40px; display: flex; justify-content: center; max-width: 100%; }
  .m-compte { position: relative; display: flex; align-items: baseline; gap: 10px; } .gros { font-size: 58px; line-height: .95; font-weight: 600; letter-spacing: -.03em; } .m-txt { font-size: 15px; font-weight: 600; color: var(--muted); }
  .verset { position: relative; margin: 0; font-size: 17px; font-style: italic; color: var(--muted); line-height: 1.35; } .verset small { display: block; font-size: 12px; font-style: normal; letter-spacing: .08em; margin-top: 3px; opacity: .8; }
  .m-stats { position: relative; display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; margin-top: 4px; }
  .puce-stat { display: flex; flex-direction: column; align-items: center; padding: 8px 14px; border-radius: 16px; background: color-mix(in srgb, var(--texte) 6%, transparent); border: 1px solid var(--ligne); min-width: 82px; } .puce-stat b { font-size: 17px; font-variant-numeric: tabular-nums; } .puce-stat small { font-size: 11px; color: var(--muted); }
  .outils { display: flex; gap: 8px; } .recherche { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 14px; border-radius: 24px; border: 1px solid var(--ligne); background: var(--surface); color: var(--muted); } .recherche input { all: unset; flex: 1; min-width: 0; font-size: 16px; color: var(--texte); }
  .tri { flex: none; min-height: 48px; padding: 0 16px; border-radius: 24px; border: 1px solid var(--ligne); background: var(--surface); color: var(--texte); font-size: 14px; font-weight: 600; }
  .filtres { display: flex; gap: 8px; overflow-x: auto; margin: 0 -16px; padding: 0 16px; scrollbar-width: none; } .filtres::-webkit-scrollbar { display: none; }
  .filtres button { flex: none; min-height: 40px; padding: 0 14px; border-radius: 20px; border: 1px solid var(--ligne); background: transparent; color: var(--texte); font-size: 13.5px; font-weight: 600; display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; } .filtres i { width: 9px; height: 9px; border-radius: 50%; } .filtres button.on { background: var(--inverse); color: var(--inverse-texte); border-color: var(--inverse); }
  .vide-carte { padding: 22px 18px; border-radius: 22px; border: 1px dashed var(--ligne); display: flex; flex-direction: column; gap: 6px; align-items: flex-start; } .premiere { font-size: 20px; font-style: italic; } .meta { font-size: 12.5px; color: var(--muted); }
  .lien { border: 0; background: transparent; color: var(--accent-encre); font-size: 14px; font-weight: 600; min-height: 44px; padding: 0; text-decoration: underline; }
  .mois-bloc { display: flex; flex-direction: column; gap: 10px; }
  .mois { display: flex; align-items: center; gap: 10px; margin: 8px 0 0; font-size: 22px; font-weight: 600; } .mois .serif { font-style: italic; } .mois .nb { font-size: 12px; font-weight: 700; padding: 2px 9px; border-radius: 10px; background: var(--surface-2); color: var(--muted); font-family: inherit; font-style: normal; } .fil-m { flex: 1; height: 1px; background: linear-gradient(90deg, var(--ligne), transparent); }
  /* Une pierre = une carte, liseré à la couleur de la rubrique */
  .pierre { position: relative; border-radius: 20px; background: var(--surface); border: 1px solid var(--ligne); overflow: hidden; display: flex; flex-direction: column; }
  .pierre::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 5px; background: var(--c); }
  .lisere { display: flex; gap: 12px; padding: 14px 14px 8px 18px; align-items: flex-start; }
  .caillou { flex: none; width: 18px; height: 15px; margin-top: 4px; border-radius: 8px 10px 6px 7px; background: var(--c); box-shadow: 0 2px 5px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.35); }
  .textes { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
  .nom { font-size: 16.5px; font-weight: 650; line-height: 1.25; }
  .bilan { font-size: 14px; color: var(--muted); font-style: italic; line-height: 1.4; margin-top: 4px; }
  .pied-p { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; padding: 4px 12px 12px 18px; }
  .chip { font-size: 11.5px; font-weight: 600; padding: 5px 10px; border-radius: 12px; background: var(--surface-2); color: var(--muted); } .chip.duree { background: color-mix(in srgb, var(--c) 18%, transparent); color: var(--texte); }
  .grow { flex: 1; }
  .pdf { flex: none; min-height: 40px; padding: 0 14px; border-radius: 20px; border: 1px solid var(--ligne); font-size: 12.5px; font-weight: 700; display: inline-flex; align-items: center; gap: 6px; letter-spacing: .04em; }
  /* Rapports */
  .vedette { border-radius: 28px; padding: 14px 14px 16px; border: 1px solid var(--ligne); background: linear-gradient(170deg, var(--surface-2), var(--surface)); display: flex; flex-direction: column; gap: 14px; }
  .v-tete { display: flex; align-items: center; gap: 8px; } .v-titre { flex: 1; display: flex; flex-direction: column; align-items: center; }
  .fleche { width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--ligne); background: var(--surface); color: var(--texte); display: inline-flex; align-items: center; justify-content: center; } .fleche:disabled { opacity: .3; }
  .sur { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent-encre); }
  .grand { font-size: 26px; font-weight: 600; font-style: italic; }
  .v-corps { display: flex; align-items: center; gap: 18px; padding: 0 6px; }
  .anneau { position: relative; flex: none; width: 104px; height: 104px; } .anneau svg { display: block; } .pct { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 600; letter-spacing: -.02em; } .pct small { font-size: 14px; color: var(--muted); margin-left: 1px; }
  .v-faits { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; min-width: 0; } .v-faits li { display: flex; align-items: baseline; gap: 8px; font-size: 13px; color: var(--muted); line-height: 1.25; } .v-faits b { font-size: 20px; color: var(--texte); min-width: 26px; font-variant-numeric: tabular-nums; }
  .petit { font-size: 12px; }
  .chaleur { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; } .lj { text-align: center; font-size: 11px; font-weight: 600; color: var(--muted); }
  .cel { position: relative; aspect-ratio: 1; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; border: 1px dashed var(--ligne); color: var(--faint); } .cel.futur { opacity: .35; }
  a.cel { border-style: solid; border-color: transparent; color: var(--texte); }
  .n0 { background: var(--surface); } .n1 { background: color-mix(in srgb, var(--bon) 22%, var(--surface)); } .n2 { background: color-mix(in srgb, var(--bon) 50%, var(--surface)); } .n3 { background: color-mix(in srgb, var(--bon) 85%, var(--surface)); }
  a.cel.n3 { color: var(--fond); }
  .envoye::after { content: ''; position: absolute; right: 4px; top: 4px; width: 5px; height: 5px; border-radius: 50%; background: currentColor; opacity: .9; }
  .legende-chaleur { display: flex; flex-wrap: wrap; gap: 6px 12px; justify-content: center; font-size: 11px; color: var(--muted); } .legende-chaleur span { display: inline-flex; align-items: center; gap: 5px; } .legende-chaleur i { width: 11px; height: 11px; border-radius: 3px; border: 1px solid var(--ligne); } .legende-chaleur i.pt { border-radius: 50%; width: 6px; height: 6px; background: var(--texte); }
  .meilleur { display: flex; flex-direction: column; gap: 2px; padding: 0 6px; font-size: 13px; } .meilleur a { font-size: 16px; font-weight: 600; color: var(--accent-encre); }
  .manquants { border-radius: 22px; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px; border: 1px solid color-mix(in srgb, var(--alerte) 55%, var(--ligne)); background: color-mix(in srgb, var(--alerte) 8%, var(--surface)); }
  .m-tete { display: flex; align-items: center; gap: 8px; } .nb { font-size: 12px; font-weight: 700; padding: 2px 9px; border-radius: 10px; background: color-mix(in srgb, var(--alerte) 25%, transparent); }
  .puces { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; } .puce { min-height: 40px; padding: 0 14px; border-radius: 20px; border: 1px solid var(--ligne); background: var(--surface-2); font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; }
  .fort { font-size: 15px; font-weight: 650; }
  .liste { display: flex; flex-direction: column; border-radius: 22px; overflow: hidden; border: 1px solid var(--ligne); background: var(--surface); }
  .semaine { box-sizing: content-box; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; min-height: 52px; }
  .semaine:not(:last-child) { border-bottom: 1px solid var(--ligne); }
  .pc { font-size: 13px; min-width: 42px; text-align: right; }
  .mini { display: flex; gap: 3px; flex: none; } .mini i { width: 9px; height: 22px; border-radius: 3px; border: 1px solid var(--ligne); }
  .tous { color: var(--accent-encre); font-size: 14px; font-weight: 600; min-height: 48px; display: flex; align-items: center; justify-content: center; }
</style>
