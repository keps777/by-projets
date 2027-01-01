<script lang="ts">
  // « Fait aujourd'hui » : une ligne par projet de prière en cours, objectifs de temps puis défis en jours.
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { projets } from '../magasin.svelte.ts';
  import { objectifs, type ObjectifSuivi } from '../objectifs-ll.svelte.ts';
  import { avancement } from '../objectifs.ts';
  import { actifLe, defiDuJour, etatDefi } from '../mois.ts';
  import { duree } from '../logique.ts';

  const jour = $derived(aujourdhui());
  const temps = $derived(objectifs().filter((o) => actifLe(o, jour)));
  const defis = $derived(projets().filter((p) => defiDuJour(p, jour)));
  const PERIODES = { semaine: 'Semaine', mois: 'Mois', total: 'Au total' };

  /** Sous le nom : où en est la période de l'objectif. */
  function periode(o: ObjectifSuivi): string {
    const fait = avancement(o, o.parJour, jour).fait;
    if (o.periode === 'jour') {
      if (!o.cible) return 'Chaque jour, sans cible';
      return fait >= o.cible ? `✓ ${duree(o.cible)} atteint` : `Reste ${duree(o.cible - fait)} sur ${duree(o.cible)}`;
    }
    const total = o.cible ? `${duree(fait)} / ${duree(o.cible)}` : duree(fait);
    return `${PERIODES[o.periode]} : ${total}${o.cible && fait >= o.cible ? ' ✓' : ''}`;
  }
</script>

<section aria-label="Fait aujourd’hui">
  <h2 class="rubrique">Fait aujourd’hui</h2>
  {#if temps.length || defis.length}
    <div class="carte liste filets">
      {#each temps as o (o.id)}
        {@const auj = o.parJour.get(jour) ?? 0}
        {@const suite = periode(o)}
        <a href="/priere/projets" aria-label="{o.nom} : {duree(auj)} aujourd’hui. {suite}">
          <span class="corps"><span class="nom sf">{o.nom}</span><span class="petit">{suite}</span></span>
          <b class:rien={!auj}>{duree(auj)}</b>
        </a>
      {/each}
      {#each defis as p (p.id)}
        {@const d = etatDefi(p, jour)}
        <a href="/priere/projet/{p.id}" aria-label="{p.nom} : jour {d.n} sur {p.jours}, {d.prie ? 'prié aujourd’hui' : 'pas encore prié aujourd’hui'}">
          <span class="corps"><span class="nom sf">{p.nom}</span><span class="petit">Jour {d.n} sur {p.jours} · {d.prie ? 'prié' : 'pas encore'}</span></span>
          <b class:rien={!d.prie}>{d.prie ? '✓' : '—'}</b>
        </a>
      {/each}
    </div>
  {:else}
    <a class="carte rangee" href="/priere/projets"><span class="corps"><strong>Aucun projet de prière en cours</strong><span class="petit">Fixer un objectif de temps ou un défi</span></span><span aria-hidden="true">›</span></a>
  {/if}
</section>

<style>
  section { flex: none; margin-top: 20px; }
  h2 { margin: 0 0 8px; font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; }
  .liste { padding-top: 0 !important; padding-bottom: 0 !important; }
  .liste a { display: flex; align-items: center; justify-content: space-between; gap: 14px; min-height: 66px; padding: 8px 0; color: var(--encre); text-decoration: none; }
  .corps { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .nom { font-size: 20px; line-height: 1.25; overflow-wrap: anywhere; }
  .corps .petit { font-size: 13px; font-variant-numeric: tabular-nums; }
  b { font-family: var(--serif); font-weight: 500; font-size: 30px; white-space: nowrap; font-variant-numeric: tabular-nums; }
  b.rien { color: var(--gris); }
  strong { font-size: 15px; font-weight: 600; }
</style>
