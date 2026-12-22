<script lang="ts">
  // « Jusqu'ici » : l'année en rayons, la part de chaque moment, la semaine, les grâces, les réponses.
  import Coque from '../../commun/Coque.svelte';
  import Verset from '../composants/Verset.svelte';
  import { ajouterJours } from '@core/dates.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { parJour, psaumes, seances, sujets } from '../magasin.svelte.ts';
  import { graces, mois, parts, rayons } from '../annee.ts';
  import { duree, exauces, totaux } from '../logique.ts';
  import { point } from '../dessins.ts';
  import { NOMS_MOMENTS } from '../modele.ts';
  import { VERSETS } from '../contenu.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  const annee = $derived(jour.slice(0, 4));
  const temps = $derived(parJour());
  const t = $derived(totaux(temps, jour));
  const lignes = $derived(rayons(temps, jour));
  const lettres = $derived(mois(jour));
  const moments = $derived(parts(seances(), annee));
  const n = $derived(graces(psaumes(), annee));
  const reponses = $derived(exauces(sujets()));
  const COULEURS = ['var(--encre)', 'var(--gris)', 'var(--moyen)', 'var(--trait)', 'var(--cadre)'];
  const heures = $derived(t.annee >= 36000 ? `${Math.round(t.annee / 3600)} h` : duree(t.annee));
  const hier = $derived(ajouterJours(jour, -1));
</script>

<Coque titre="Jusqu’ici." surtitre={annee} action={{ label: 'Ajouter un temps', onclick: () => routeur.aller('/priere/temps-fait') }} onglets={onglets('parcours')}>
  <a class="soleil" href="/priere/journee/{jour}" aria-label="{duree(t.annee)} seul avec Lui en {annee}. Voir aujourd’hui">
    <svg viewBox="0 0 372 372" aria-hidden="true">
      {#each lignes as r, i (i)}
        {@const de = point(186, 88, r.degres)}
        {@const a = point(186, 88 + r.longueur, r.degres)}
        <path d="M{de[0].toFixed(1)} {de[1].toFixed(1)}L{a[0].toFixed(1)} {a[1].toFixed(1)}" stroke="var(--{r.ton})" stroke-width={r.large} />
      {/each}
      <circle cx="186" cy="186" r="80" fill="none" stroke="var(--trait)" />
      {#each lettres as l, i (i)}
        {@const c = point(186, 172, l.degres)}
        <text x={c[0].toFixed(1)} y={c[1].toFixed(1)}>{l.lettre}</text>
      {/each}
    </svg>
    <div><b>{heures}</b><span class="petit">seul avec Lui</span></div>
  </a>

  {#if moments.length}
    <div class="parts" role="img" aria-label={moments.map((m) => `${NOMS_MOMENTS[m.moment]} ${m.part} %`).join(', ')}>
      {#each moments as m, i (m.moment)}<i style:flex-grow={Math.max(1, m.part)} style:background={COULEURS[i]}></i>{/each}
    </div>
    <div class="legende">
      {#each moments as m, i (m.moment)}<span><i style:background={COULEURS[i]}></i>{NOMS_MOMENTS[m.moment]} {m.part} %</span>{/each}
    </div>
  {/if}

  <div class="chiffres">
    <a class="carte" href="/priere/journee/{jour}"><b class="serif">{duree(t.semaine)}</b><span class="petit">cette semaine</span></a>
    <a class="carte" href="/priere/cahier"><b class="serif">{n}</b><span class="petit">grâce{n > 1 ? 's' : ''}</span></a>
    <a class="carte" href={reponses.length ? `/priere/exauce/${reponses[0].id}` : '/priere/sujets'}><b class="serif">{reponses.length}</b><span class="petit">réponse{reponses.length > 1 ? 's' : ''}</span></a>
  </div>
  <div class="verset"><Verset verset={VERSETS.secourus} taille={19} /></div>
  <div class="liens pousse">
    <a class="lien fort" href="/priere/journee/{hier}">Voir hier</a>
    <a class="lien discret" href="/priere/reglages">Réglages</a>
  </div>
</Coque>

<style>
  .soleil { display: block; position: relative; width: 100%; max-width: 344px; margin: -12px auto 0; flex: none; color: var(--encre); text-decoration: none; }
  svg { display: block; width: 100%; }
  text { font-size: 11px; font-weight: 600; fill: var(--gris); text-anchor: middle; dominant-baseline: middle; }
  .soleil div { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .soleil b { font-family: var(--serif); font-weight: 500; font-size: 42px; line-height: 1; white-space: nowrap; }
  .parts { display: flex; gap: 3px; margin-top: 8px; }
  .parts i { flex-basis: 0; height: 10px; border-radius: 3px; }
  .legende { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 10px; margin-top: 9px; }
  .legende span { display: flex; align-items: center; gap: 4px; font-size: 11px; white-space: nowrap; color: var(--gris); }
  .legende i { width: 7px; height: 7px; border-radius: 4px; border: 1px solid var(--moyen); }
  .chiffres { display: flex; gap: 10px; margin-top: 14px; }
  .chiffres a { flex: 1; min-width: 0; padding: 12px; }
  .chiffres b { display: block; font-weight: 500; font-size: 26px; line-height: 1; white-space: nowrap; }
  .chiffres span { margin-top: 5px; }
  .verset { margin-top: 16px; }
  .liens { display: flex; justify-content: space-between; padding-top: 8px; }
  .liens a { font-size: 14px; text-decoration: none; }
  .fort { font-weight: 600; color: var(--encre); }
</style>
