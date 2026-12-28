<script lang="ts">
  // Aujourd'hui (spec §38) : la Bible ouverte, la journée, le compteur.
  import { LIVRES } from '@core/bible.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Coque from '../../commun/Coque.svelte';
  import Signe from '../../commun/Signe.svelte';
  import LivreOuvert from '../composants/LivreOuvert.svelte';
  import { onglets } from '../onglets.ts';
  import { adresse, ecrireReglages, lireReglages, placeRetenue } from '../reglages.ts';
  import { CHAPITRES_AT, CHAPITRES_NT, TOTAL_CHAPITRES, TOTAL_VERSETS, compter } from '../noyau/compteur.ts';
  import { lectures } from '../journal.ts';
  import { secondesDuJour } from '../chrono.svelte.ts';
  import { surveiller } from '../surlignages.ts';

  const auj = $derived(aujourdhui());
  const journal = $derived((surveiller(), lectures()));
  const bilan = $derived(compter(journal, auj));
  const place = $derived((surveiller(), placeRetenue()));
  const ici = $derived(`${LIVRES[place.l].nom} ${place.c}`);
  const commence = $derived(bilan.lectures > 0 || place.l > 0 || place.c > 1);
  const minutes = $derived(Math.round(secondesDuJour() / 60));
  const n = (x: number) => x.toLocaleString('fr-CA');
  const s = (x: number, mot: string) => `${n(x)} ${mot}${x > 1 ? 's' : ''}`;
  const pourcent = (x: number, total: number) => (!x ? '0 %' : x / total < 0.01 ? '< 1 %' : `${Math.floor((x / total) * 100)} %`);
  const lire = () => routeur.aller(adresse(place.l, place.c));
  function comparer() {
    ecrireReglages({ ...lireReglages(), version: 'deux' });
    lire();
  }
  const barres = $derived([
    { nom: 'Chapitres', fait: bilan.chapitres, total: TOTAL_CHAPITRES },
    { nom: 'Versets', fait: bilan.versets, total: TOTAL_VERSETS },
    { nom: 'Ancien Testament', fait: bilan.ancien, total: CHAPITRES_AT },
    { nom: 'Nouveau Testament', fait: bilan.nouveau, total: CHAPITRES_NT }
  ]);
  const plusHaut = $derived(Math.max(1, ...bilan.semaine.jours));
  const rangAuj = $derived((new Date(`${auj}T12:00:00Z`).getUTCDay() + 6) % 7);
</script>

<Coque titre={commence ? `Reprends à ${ici}` : 'Ouvre ta Bible'} surtitre="Bible" relief action={{ label: `Lire ${ici}`, onclick: lire }} onglets={onglets('jour')}>
  <LivreOuvert lus={bilan.chapitres} onclick={lire} />

  <section class="epaisse" aria-label="Aujourd’hui">
    <div class="jour-tete">
      <h2>{bilan.jour.chapitres ? `Aujourd’hui : ${s(bilan.jour.chapitres, 'chapitre')}` : 'Aujourd’hui : rien encore'}</h2>
      {#if minutes}<b>{minutes} min</b>{/if}
    </div>
    <p class="discret">{bilan.jour.chapitres ? `${s(bilan.jour.versets, 'verset')} lus` : 'Un chapitre compte quand tu le dis, en bas de la page.'}</p>
  </section>

  <div class="clavier" style="--col: 3">
    <button type="button" class="touche active" onclick={lire}><Signe nom="lecture" />Lire</button>
    <a class="touche" href="/ma-bible/livres"><Signe nom="cases" />Les 66 livres</a>
    <button type="button" class="touche" onclick={comparer}><Signe nom="carnet" />Comparer</button>
  </div>

  <div class="titre-bloc"><h2>Compteur</h2><span>{pourcent(bilan.chapitres, TOTAL_CHAPITRES)} de la Bible</span></div>
  <section class="epaisse compteur" aria-label="Compteur de lecture">
    {#each barres as b (b.nom)}
      <div class="mesure">
        <p><span>{b.nom}</span><span><b>{n(b.fait)}</b> sur {n(b.total)}</span></p>
        <span class="rail" role="progressbar" aria-label={b.nom} aria-valuenow={b.fait} aria-valuemin="0" aria-valuemax={b.total}><i style:width={`${b.fait ? Math.max(1.5, (b.fait / b.total) * 100) : 0}%`}></i></span>
      </div>
    {/each}
  </section>

  <section class="epaisse" aria-label="Cette semaine">
    <p class="ligne"><span>Cette semaine</span><b>{s(bilan.semaine.chapitres, 'chapitre')} · {s(bilan.semaine.versets, 'verset')}</b></p>
    <ul class="semaine">
      {#each ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as lettre, i (i)}
        <li class:auj={i === rangAuj} aria-label={`Jour ${i + 1} : ${s(bilan.semaine.jours[i], 'chapitre')}`}>
          <span class="colonne"><i style:height={`${(bilan.semaine.jours[i] / plusHaut) * 100}%`}></i></span>
          <b>{bilan.semaine.jours[i] || ''}</b><small>{lettre}</small>
        </li>
      {/each}
    </ul>
  </section>

  <div class="tas">
    <section class="epaisse" aria-label="Lectures au total">
      <strong>{n(bilan.lectures)}</strong><small>{bilan.lectures > 1 ? 'chapitres lus au total, relectures comprises' : 'chapitre lu au total, relectures comprises'}</small>
    </section>
    <section class="epaisse" aria-label="Bible entière">
      <strong>{bilan.bible} fois</strong><small>la Bible entière{bilan.bible ? ` · tour suivant : ${n(bilan.tour)} sur ${n(TOTAL_CHAPITRES)}` : ''}</small>
    </section>
  </div>
</Coque>

<style>
  .jour-tete { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
  .jour-tete b { flex: none; font-size: 14px; color: var(--rouge); }
  .compteur { display: flex; flex-direction: column; gap: 14px; }
  .mesure p, .ligne { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; font-size: 14px; }
  .mesure p span + span { color: var(--gris); }
  .mesure b { font-family: var(--serif); font-size: 24px; font-weight: 500; color: var(--encre); }
  .rail { display: block; height: 9px; margin-top: 4px; border-radius: 5px; background: var(--r-creux); box-shadow: inset 0 2px 0 var(--r-ombre-creux); overflow: hidden; }
  .rail i { display: block; height: 100%; border-radius: 5px; background: var(--encre); }
  .ligne b { font-size: 13px; text-align: right; }
  .semaine { display: flex; gap: 8px; list-style: none; margin: 12px 0 0; padding: 0; }
  .semaine li { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; }
  .colonne { display: flex; align-items: flex-end; width: 100%; height: 52px; border-radius: 6px; background: var(--r-creux); overflow: hidden; }
  .colonne i { display: block; width: 100%; background: var(--encre); }
  li.auj .colonne i { background: var(--rouge); }
  li.auj small { color: var(--encre); font-weight: 700; }
  .semaine b { min-height: 17px; font-size: 12px; }
  small { font-size: 12px; color: var(--gris); }
  .tas { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .tas strong { display: block; font-family: var(--serif); font-size: 32px; font-weight: 500; }
  .tas small { display: block; }
</style>
