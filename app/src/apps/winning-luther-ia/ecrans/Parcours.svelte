<script lang="ts">
  // Les chiffres réels face aux objectifs.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Compteur from '../composants/Compteur.svelte';
  import { nomMois } from '../logique.ts';
  import { ateliersDuMois, chemin, derniersMois, duMois, moisAvant, moisDe, moisRestants, regularite } from '../parcours.ts';
  import { vagueEnCours } from '../rendezvous.ts';
  import { demandes, noterDemandes, personnes, reglages, rendezVous, semaines } from '../depot.ts';
  import { BASE, onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const obj = $derived(reglages());
  let recul = $state(0);
  const mois = $derived(moisAvant(moisDe(auj), recul));
  const barres = $derived(derniersMois(moisDe(auj)).map((m) => ({ m, n: demandes(m) })));
  const haut = $derived(Math.max(obj.demandes, 1, ...barres.map((b) => b.n)));
  const rv = $derived(rendezVous().map((r) => r.v));
  const sem = $derived(semaines());
  const suite = $derived(regularite(sem, rv, obj, auj));
  const gens = $derived(chemin(personnes().map((p) => p.v)));
  const total = $derived(Math.max(1, gens[0]?.n ?? 0));
  const vagues = $derived(rv.filter((r) => vagueEnCours(r, auj)));
  const chiffres = $derived([
    { nom: 'Vidéos', n: duMois([...sem.values()], 'video', mois), aide: `${obj.video} par semaine` },
    { nom: 'LinkedIn', n: duMois([...sem.values()], 'linkedin', mois), aide: `${obj.linkedin} par semaine` },
    { nom: 'Tournois', n: duMois([...sem.values()], 'tournoi', mois), aide: `${obj.tournoi} par semaine` },
    { nom: 'Ateliers', n: ateliersDuMois(rv, mois), aide: `${obj.ateliers} par mois` }
  ]);
</script>

<Coque relief titre="Parcours" surtitre="Réel et visé" onglets={onglets('parcours')} secondaire={{ label: 'Modifier les objectifs', onclick: () => routeur.aller(`${BASE}/objectifs`) }}>
  <div class="mois">
    <button type="button" class="puce" aria-label="Mois précédent" onclick={() => (recul += 1)}>‹</button>
    <b>{nomMois(mois)}</b>
    <button type="button" class="puce" aria-label="Mois suivant" disabled={!recul} onclick={() => (recul -= 1)}>›</button>
  </div>
  <div class="epaisse">
    <p class="rubrique">Demandes de mentorat</p>
    <Compteur nom="Demandes de mentorat" valeur={demandes(mois)} onchange={(n) => noterDemandes(mois, n)} />
    <p class="wl-note centre" data-testid="vise">sur {obj.demandes} nouveaux étudiants par mois</p>
  </div>
  <div class="barres" role="img" aria-label="Demandes des six derniers mois : {barres.map((b) => `${nomMois(b.m)} ${b.n}`).join(', ')}">
    {#each barres as b (b.m)}
      <span><b>{b.n}</b><i style="height: {Math.round((b.n / haut) * 70)}px" class:plein={b.n >= obj.demandes}></i><small>{nomMois(b.m).slice(0, 3)}</small></span>
    {/each}
  </div>
  <p class="wl-note centre">{moisRestants(auj, obj.echeance) ? `Encore ${moisRestants(auj, obj.echeance)} mois d’ici ${nomMois(moisDe(obj.echeance)).toLowerCase()}.` : `L’échéance de ${nomMois(moisDe(obj.echeance)).toLowerCase()} est arrivée.`}</p>

  <h2 class="rubrique wl-etiq">Semaines au rythme</h2>
  <div class="carres" role="img" aria-label="{suite.filter((s) => s.tenue).length} semaines tenues sur les 8 dernières">
    {#each suite as s (s.lundi)}<span class:tenue={s.tenue}>{s.tenue ? '✓' : ''}</span>{/each}
  </div>
  <p class="wl-note">{suite.filter((s) => s.tenue).length} sur les 8 dernières. Une semaine manquée se reprend, elle ne se paie pas.</p>

  <h2 class="rubrique wl-etiq">Ce mois-là</h2>
  <div class="quatre">
    {#each chiffres as c (c.nom)}<div class="epaisse"><b>{c.n}</b><strong>{c.nom}</strong><small>{c.aide}</small></div>{/each}
  </div>

  <h2 class="rubrique wl-etiq">Leur chemin</h2>
  {#each gens as e (e.cle)}
    <div class="etape"><span>{e.nom}</span><b data-testid="etape-{e.cle}">{e.n}</b><i style="width: {Math.round((e.n / total) * 100)}%"></i></div>
  {/each}
  <p class="wl-note">Chaque étape compte ceux qui l’ont atteinte.</p>

  {#if vagues.length}
    <h2 class="rubrique wl-etiq">Vague en cours</h2>
    {#each vagues as r, i (i)}
      <p><b>{r.inscrits} / {r.places}</b> places · {r.mentors} {r.mentors > 1 ? 'mentors' : 'mentor'}</p>
    {/each}
  {/if}
</Coque>

<style>
  .mois { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; font-size: 17px; }
  .mois .puce { width: 44px; height: 44px; border-radius: 22px; font-size: 22px; padding: 0; }
  .puce:disabled { opacity: 0.3; }
  .centre { text-align: center; }
  .epaisse > .rubrique { margin-bottom: 14px; }
  .barres { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; align-items: end; margin-top: 8px; }
  .barres span { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 13px; }
  .barres i { display: block; width: 100%; min-height: 3px; border-radius: 6px 6px 2px 2px; background: var(--gris); }
  .barres i.plein { background: var(--encre); }
  .barres small { color: var(--gris); }
  .carres { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 6px; }
  .carres span { aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border-radius: 10px; border: 1px solid var(--trait); font-weight: 700; }
  .carres span:last-child { border: 2px solid var(--rouge); }
  .carres span.tenue { background: var(--encre); color: var(--papier); }
  .quatre { display: grid; grid-template-columns: 1fr 1fr; column-gap: 12px; }
  .quatre b { display: block; font: 500 34px/1.1 var(--serif); }
  .quatre strong, .quatre small { display: block; font-size: 14px; }
  .quatre small { color: var(--gris); font-size: 12px; }
  .etape { display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; padding: 8px 0; }
  .etape i { grid-column: 1 / -1; display: block; height: 6px; border-radius: 3px; background: var(--encre); min-width: 3px; }
</style>
