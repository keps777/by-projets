<script lang="ts">
  // Saisir sans quitter l'écran : la mesure d'un point en un geste. Mêmes écritures que la saisie du jour des Rapports.
  import { untrack } from 'svelte';
  import { itemsDesLivres, type MesureRapport } from '@core/rapport.ts';
  import { cleDuLivre, type LivreSuivi } from '@core/lignes.ts';
  import type { Jour, Metrique, TypeMetrique } from '@core/types.ts';
  import { formatTemps } from '@core/units.ts';
  import Volet from '../../ui/Volet.svelte';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { contenuDuJour, saisirJour } from '../../screens/projets/donnees.ts';
  import type { PointCalcule } from '../../screens/rapports/calcul.ts';
  import { boutons, champsExacts, depuisChamps, estRapide, manque, objectifLisible } from './saisie.ts';
  import { valeurCourte } from './vue.ts';
  import { etat } from './etat.svelte.ts';

  let { ouvert, point, metriques, jour, hier, chrono = null, suivant = null, onfermer, onsuivant, ontout, onchrono }: {
    ouvert: boolean; point: PointCalcule | null; metriques: Metrique[]; jour: Jour;
    /** Ce que ce point avait la veille. */ hier: string;
    /** Chrono pas encore validé de ce point, ce jour-là. */ chrono?: { texte: string; enCours: boolean } | null;
    /** Code du prochain point à compléter. */ suivant?: string | null;
    onfermer: () => void; onsuivant: () => void; /** La saisie complète (note, passages, livres, autre jour). */ ontout: () => void; onchrono: () => void;
  } = $props();

  let choix = $state<string | null>(null);
  let exact = $state(false);
  // Ne repart de zéro qu'en changeant de point, pas à chaque écriture (le point est alors recalculé).
  const idPoint = $derived(point?.point.id);
  // La mesure choisie à l'ouverture reste sous le doigt, même une fois son objectif atteint.
  $effect(() => { void idPoint; untrack(() => { choix = (rapides.find((m) => manque(mesureDe(m.cle)) > 0) ?? rapides[0])?.cle ?? null; }); exact = false; });

  const mesureDe = (cle: string): MesureRapport | undefined => point?.mesures[point.point.mesures.findIndex((m) => m.cle === cle)];
  const rapides = $derived(metriques.filter((m) => estRapide(m.type)));
  const metrique = $derived(rapides.find((m) => m.cle === choix) ?? rapides[0] ?? null);
  const mesure = $derived(metrique ? mesureDe(metrique.cle) : undefined);
  const fait = $derived(mesure?.fait ?? 0);
  const reste = $derived(manque(mesure));
  const autre = $derived(rapides.find((m) => m.cle !== metrique?.cle && manque(mesureDe(m.cle)) > 0));
  const passages = $derived(point?.mesures.find((m) => m.type === 'reference'));
  const livres = $derived((point?.point.livres ?? []).filter((l) => l.actif));

  /** Total déjà écrit ce jour-là pour une clé (hors pages venues des livres). */
  function ecrit(cle: string): number {
    const e = point?.point.projet_id ? contenuDuJour(point.point.projet_id, jour).get(cle) : undefined;
    return e ? e.nums.reduce((s, x) => s + x, 0) + Number(e.manuel ?? 0) : 0;
  }
  function ajouter(cle: string, type: TypeMetrique, delta: number): void {
    if (!point?.point.projet_id) return;
    saisirJour(point.point.projet_id, jour, [{ cle, type, num: Math.max(0, ecrit(cle) + delta) }], aujourdhui());
  }
  const poser = (total: number) => { if (metrique) ajouter(metrique.cle, metrique.type, total - fait); };
  function saisirExact(i: number, texte: string): void {
    if (!metrique) return;
    const v = champsExacts(metrique, fait).map((c) => c.valeur);
    v[i] = Number(texte.replace(',', '.'));
    poser(depuisChamps(metrique.type, v));
  }
  function atteindre(): void {
    if (!metrique) return;
    const encore = autre;
    ajouter(metrique.cle, metrique.type, reste);
    if (encore) choix = encore.cle;
    else onsuivant();
  }

  const lectures = $derived((point?.valeurs ?? []).map((v) => ({ cle: v.cle, jour: v.jour, valeur: v.valeur })));
  const pagesDe = (l: LivreSuivi) => { const x = itemsDesLivres([l], lectures, jour, jour)[0]?.livre; return x ? `${x.cumul}${x.total ? `/${x.total}` : ''} p` : 'terminé'; };
  const grand = $derived(!mesure ? '—' : metrique!.type === 'temps' ? formatTemps(fait, mesure.approx) : valeurCourte([{ ...mesure, attendu: null }], etat.signature.langue));
  const objectif = $derived(!mesure?.attendu ? (metrique?.type === 'nombre' ? metrique.unite : '') : `sur ${metrique!.type === 'temps' || metrique!.type === 'montant' || metrique!.type === 'distance' ? objectifLisible(mesure) : objectifLisible(mesure).split('/')[0]}${metrique!.type === 'nombre' ? ` ${metrique!.unite}` : ''}`);
</script>

<Volet {ouvert} {onfermer} label="Saisie rapide">
  {#if point}
    <div class="tete">
      <h2>{point.point.libelle || point.point.code}</h2>
      {#if metrique && metrique.type !== 'oui_non'}<button type="button" class="texte-btn" aria-pressed={exact} onclick={() => (exact = !exact)}>{exact ? 'Rapide' : 'Exact'}</button>{/if}
    </div>

    {#if rapides.length > 1}
      <div class="mesures" role="group" aria-label="Mesure">
        {#each rapides as m (m.cle)}<button type="button" class="puce" aria-pressed={metrique?.cle === m.cle} onclick={() => (choix = m.cle)}>{m.nom}</button>{/each}
      </div>
    {/if}

    {#if metrique && mesure}
      <div>
        <p class="valeur"><span class="grand" data-testid="valeur-saisie">{grand}</span><span class="objectif">{objectif}</span></p>
        {#if mesure.attendu}<div class="barre" aria-hidden="true"><div style:width="{Math.min(100, (fait / mesure.attendu) * 100)}%"></div></div>{/if}
      </div>
    {/if}

    {#if chrono}
      <div class="ligne-volet">
        <span>Chrono <strong>{chrono.texte}</strong> pas encore compté</span>
        <button type="button" class="puce fort" onclick={onchrono}>{chrono.enCours ? 'Arrêter et valider' : 'Valider'}</button>
      </div>
    {/if}

    {#each livres as l (l.id)}
      <div class="ligne-volet">
        <span class="titre-livre"><em>{l.titre}</em> · {pagesDe(l)}</span>
        <span class="deux">
          <button type="button" class="puce" aria-label="Une page de plus : {l.titre}" onclick={() => ajouter(cleDuLivre(l.id), 'nombre', 1)}>+1 p</button>
          <button type="button" class="puce" aria-label="Cinq pages de plus : {l.titre}" onclick={() => ajouter(cleDuLivre(l.id), 'nombre', 5)}>+5 p</button>
        </span>
      </div>
    {/each}
    {#if passages}
      <button type="button" class="ligne-volet lien-rang" onclick={ontout}><span class="gris">Passages</span><span class="titre-livre">{passages.texte?.trim() || 'Choisir'} ›</span></button>
    {/if}
    {#if hier}<div class="ligne-volet"><span class="gris">Veille</span><strong>{hier}</strong></div>{/if}

    {#if metrique?.type === 'oui_non'}
      <div class="quatre deux-col">
        <button type="button" aria-pressed={fait < 1} onclick={() => poser(0)}>Non</button>
        <button type="button" aria-pressed={fait >= 1} onclick={() => poser(1)}>Oui</button>
      </div>
    {:else if metrique && exact}
      <div class="champs">
        {#each champsExacts(metrique, fait) as c, i (c.nom)}
          <label><input type="number" inputmode="decimal" min="0" value={c.valeur} onchange={(e) => saisirExact(i, e.currentTarget.value)} />{c.nom}</label>
        {/each}
      </div>
    {:else if metrique}
      {#if metrique.cle === 'nombre:pages' && livres.length}<p class="hors-livres">Pages hors livres suivis</p>{/if}
      <div class="quatre">
        {#each boutons(metrique.type, metrique.cle) as b (b.delta)}<button type="button" onclick={() => ajouter(metrique.cle, metrique.type, b.delta)}>{b.libelle}</button>{/each}
      </div>
    {/if}

    <button type="button" class="texte-btn tout" onclick={ontout}>Tout saisir : note, livres, autre jour</button>

    {#if reste > 0 && mesure}
      <button type="button" class="valider" onclick={atteindre}>Atteint · {objectifLisible(mesure)}{#if !autre && suivant}<span>puis {suivant}</span>{/if}</button>
    {:else}
      <button type="button" class="valider" onclick={suivant ? onsuivant : onfermer}>{suivant ? `Suivant · ${suivant}` : 'Terminé'}</button>
    {/if}
  {/if}
</Volet>

<style>
  .tete { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: -6px; }
  h2 { flex: 1; min-width: 0; font-size: 23px; margin: 0; overflow-wrap: anywhere; }
  .texte-btn { flex: none; min-height: 44px; padding: 0 8px; border: 0; background: none; color: var(--gris); font-size: 14px; }
  .tout { align-self: center; text-decoration: underline; text-underline-offset: 3px; }
  .mesures { display: flex; flex-wrap: wrap; gap: 8px; }
  .valeur { margin: 0; display: flex; align-items: baseline; flex-wrap: wrap; gap: 10px; }
  .grand { font-family: var(--serif); font-size: 52px; line-height: 1; font-variant-numeric: tabular-nums; }
  .objectif { font-size: 16px; color: var(--gris); }
  .barre { height: 6px; border-radius: 3px; background: var(--trait); margin-top: 8px; overflow: hidden; }
  .barre div { height: 6px; background: var(--encre); }
  .ligne-volet { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 46px; font-size: 14px; }
  .lien-rang { width: 100%; padding: 0; border: 0; background: none; color: var(--encre); text-align: left; }
  .titre-livre { min-width: 0; overflow-wrap: anywhere; }
  .gris { color: var(--gris); }
  .hors-livres { margin: 0 0 -6px; font-size: 12px; color: var(--gris); }
  .deux { flex: none; display: flex; gap: 8px; }
  .puce { flex: none; min-height: 44px; border-radius: 22px; }
  .fort { border-color: var(--encre); font-weight: 600; }
  .quatre { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .deux-col { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .quatre button { min-height: 52px; border-radius: 14px; border: 1px solid var(--trait); background: var(--papier); color: var(--encre); font-size: 16px; font-weight: 600; white-space: nowrap; }
  .quatre button[aria-pressed='true'] { background: var(--encre); color: var(--papier); }
  .champs { display: flex; gap: 12px; }
  .champs label { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--gris); }
  .champs input { width: 100%; min-width: 0; height: 52px; box-sizing: border-box; border-radius: 14px; border: 1px solid var(--trait); background: var(--papier); color: var(--encre); font-size: 18px; text-align: center; }
  .valider { flex: none; display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 56px; border-radius: 16px; border: 0; background: var(--encre); color: var(--papier); font-size: 16px; font-weight: 700; }
  .valider span { font-size: 13px; font-weight: 500; }
</style>
