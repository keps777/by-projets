<script lang="ts">
  // Le mois : la lecture de chaque jour au calendrier, le détail du jour touché, puis la complétude de chaque projet.
  import { dernierDuMois, moisDe, premierDuMois } from '@core/dates.ts';
  import type { Jour, Mois } from '@core/types.ts';
  import Calendrier from '../../commun/accueil/Calendrier.svelte';
  import CompletionMois from './CompletionMois.svelte';
  import { titreDe, type Lecture } from '../depot.ts';
  import { jourLong } from '../logique.ts';
  import { bilanMois, butDuJour, caseJour, luDit, mesureDite, mesurePrincipale, RIEN, type Lu } from '../mois.ts';
  import type { ObjectifLecture } from '../objectifs-ll.ts';

  let { auj, l, parJour, objectifs }: { auj: Jour; l: Lecture; parJour: Map<Jour, Lu>; objectifs: ObjectifLecture[] } = $props();

  const principale = (mois: Mois) => mesurePrincipale(butDuJour(l.regle.minutes, objectifs, auj), bilanMois(parJour, mois, auj));
  function total(mois: Mois): string {
    const m = principale(mois);
    return mesureDite(bilanMois(parJour, mois, auj)[m], m);
  }
  function detail(mois: Mois): string {
    const b = bilanMois(parJour, mois, auj), autre = principale(mois) === 'temps' ? 'pages' : 'temps';
    return [b[autre] ? mesureDite(b[autre], autre) : '', `${b.jours} ${b.jours > 1 ? 'jours lus' : 'jour lu'} sur ${b.sur}`].filter(Boolean).join(' · ');
  }
  /** La légende ne se dit que si un jour du mois montré a un objectif. */
  const avecBut = (mois: Mois): boolean => l.regle.minutes > 0
    || objectifs.some((o) => !!o.mesure && o.periode === 'jour' && !!o.cible && o.debut <= dernierDuMois(mois) && (!o.fin || o.fin >= premierDuMois(mois)));
  function caseDe(j: Jour) {
    const lu = parJour.get(j) ?? RIEN;
    const c = caseJour(lu, butDuJour(l.regle.minutes, objectifs, j), principale(moisDe(j)));
    return { ...c, href: `#jour-${j}`, aria: `${jourLong(j)} : ${luDit(lu) || 'rien lu'}${c.part === null ? '' : c.niveau === 'plein' ? ', objectif atteint' : ', objectif pas atteint'}` };
  }

  // Toucher un jour dit, sous le calendrier, ce qui y a été lu (toucher encore : refermer).
  let touche = $state<Jour | null>(null);
  function toucher(e: MouseEvent) {
    const j = (e.target as Element).closest('a[href^="#jour-"]')?.getAttribute('href')?.slice(6);
    if (!j) return;
    e.preventDefault();
    touche = touche === j ? null : j;
  }
  function livresDu(jour: Jour): { id: string; pages: number }[] {
    const par = new Map<string, number>();
    for (const s of l.seances) if (s.jour === jour) for (const [id, n] of Object.entries(s.livres)) par.set(id, (par.get(id) ?? 0) + n);
    return [...par].filter(([, n]) => n > 0).map(([id, pages]) => ({ id, pages }));
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="enveloppe" onclickcapture={toucher}>
  <Calendrier {auj} {total} {detail} {caseDe} legende={(m) => (avecBut(m) ? 'Case pleine : objectif du jour atteint.' : '')}>
    {#snippet children(mois, nom)}
      {#if touche && moisDe(touche) === mois}
        <div class="carte jour" role="status">
          <p><strong>{jourLong(touche)}</strong> · {luDit(parJour.get(touche) ?? RIEN) || 'rien lu'}</p>
          {#each livresDu(touche) as b (b.id)}<a href="/lire/livre/{b.id}"><span>{titreDe(l, b.id)}</span> <b>{b.pages} p</b></a>{/each}
        </div>
      {/if}
      <CompletionMois {auj} {mois} {nom} {l} {parJour} {objectifs} />
    {/snippet}
  </Calendrier>
</div>

<style>
  .enveloppe { flex: none; }
  .jour { margin-top: 8px; }
  p { margin: 0; font-size: 15px; }
  strong::first-letter { text-transform: uppercase; }
  strong { display: inline-block; }
  a { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px; color: var(--encre); }
  a span { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  a b { flex: none; white-space: nowrap; }
</style>
