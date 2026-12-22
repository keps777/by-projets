<script lang="ts">
  // Aujourd'hui : pour qui prier, la question à travailler, le prochain rendez-vous.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Verrou from '../composants/Verrou.svelte';
  import Icone from '../composants/Icone.svelte';
  import { onglets } from '../onglets.ts';
  import { BASE, ecran } from '../etat.svelte.ts';
  import { amis, appris, notes, prier } from '../depot.ts';
  import { NIVEAU_PRET, aMaitriser, amiDuJour, heureCourte, jourEnLettres, joursPries, niveau, prochaineRencontre, quand } from '../logique.ts';
  import { point } from '../geo.ts';
  import { VERSETS } from '../contenu/versets.ts';
  import { QUESTIONS, questionDe } from '../contenu/questions.ts';

  const jour = $derived(aujourdhui());
  const tous = $derived(amis());
  const propose = $derived(amiDuJour(tous, jour));
  let choisi = $state('');
  // Après « J'ai prié », l'ami reste à l'écran.
  const centre = $derived(tous.find((a) => a.id === choisi) ?? propose ?? tous[0]);
  const autres = $derived(centre ? tous.filter((a) => a.id !== centre.id).slice(0, 4) : []);
  const prie = $derived(!!centre?.prie.includes(jour));
  const jours = $derived(centre ? joursPries(centre.prie, jour) : 0);
  const titre = $derived(!centre ? 'Pour qui prier ?' : !prie ? `Prie pour ${ecran.nom(centre)}.` : propose ? `Prié pour ${ecran.nom(centre)}.` : 'Tu as prié.');
  const etude = $derived(questionDe(aMaitriser(QUESTIONS.map((q) => q.id), appris(), notes()) ?? undefined));
  const rdv = $derived(prochaineRencontre(tous, jour));

  const places = [point(196, 174, 154, 52), point(196, 174, 154, 120), point(196, 174, 154, 240), point(196, 174, 154, 308)];
  const x = (v: number) => `${(v / 392) * 100}%`;
  const y = (v: number) => `${(v / 348) * 100}%`;
  const marque = $derived(point(196, 174, 100, (prie ? Math.max(0, jours - 1) : jours % 30) * 12));

  function jaiPrie(): void {
    if (!centre) return;
    choisi = centre.id;
    prier(centre.id, jour);
  }
</script>

<Coque {titre} surtitre={jourEnLettres(jour)} onglets={onglets('aujourdhui')}
  secondaire={centre ? { label: prie ? 'Prié ✓' : 'J’ai prié', onclick: jaiPrie } : { label: '+ Un ami', onclick: () => { ecran.feuille = { type: 'ami' }; } }}
  action={{ label: 'Je suis avec quelqu’un', onclick: () => routeur.aller(`${BASE}/direct`) }}>
  <Verrou />

  <div class="dessin">
    <svg viewBox="0 0 392 348" aria-hidden="true">
      <circle cx="196" cy="174" r="154" fill="none" stroke="var(--trait)" stroke-dasharray="2 7" />
      {#each Array(30) as _, i (i)}
        {@const a = point(196, 174, 90, i * 12)}
        {@const b = point(196, 174, i < jours ? 108 : 102, i * 12)}
        <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} stroke={i < jours ? 'var(--encre)' : 'var(--trait)'} stroke-width="4.5" stroke-linecap="round" />
      {/each}
      {#if centre}<circle cx={marque[0]} cy={marque[1]} r="8" fill="var(--rouge)" stroke="var(--papier)" stroke-width="3" />{/if}
    </svg>
    {#if centre}
      <a class="pose coeur" style:left={x(196)} style:top={y(174)} href={`${BASE}/ami/${centre.id}`} aria-label={`${ecran.nom(centre)}, voir son chemin`}>
        <span class="lettre">{ecran.initiale(centre)}</span>
        <span class="compte">{jours === 0 ? 'à prier' : jours === 1 ? '1er jour' : `${jours}ᵉ jour`}</span>
      </a>
      {#each autres as a, i (a.id)}
        <button type="button" class="pose autre" style:left={x(places[i][0])} style:top={y(places[i][1])} onclick={() => { choisi = a.id; }} aria-label={`Choisir ${ecran.nom(a)}`}>
          <span class="rond">{ecran.initiale(a)}</span><span class="nom">{ecran.nom(a)}</span>
        </button>
      {/each}
    {:else}
      <button type="button" class="pose coeur" style:left={x(196)} style:top={y(174)} onclick={() => { ecran.feuille = { type: 'ami' }; }} aria-label="Ajouter un ami">
        <span class="lettre">+</span><span class="compte">un ami</span>
      </button>
    {/if}
  </div>

  {#if tous.length > 5}<p class="centre petit"><a href={`${BASE}/projets`}>Voir les {tous.length} amis</a></p>{/if}
  <p class="citation">« {VERSETS.veut.texte} »</p>
  <p class="centre petit ref">{VERSETS.veut.ref}</p>

  <div class="pile">
    {#if etude}
      {@const n = niveau(appris(), etude.id)}
      <a class="carte ligne" href={`${BASE}/question/${etude.id}`}>
        <span class="pastille"><Icone nom={etude.icone} /></span>
        <span class="grand">
          <span class="rubrique">La question à maîtriser</span><br>
          <span class="voix">{etude.titre}</span>
          <span class="crans" role="img" aria-label={`${n} sur ${NIVEAU_PRET}`}>{#each Array(NIVEAU_PRET) as _, i (i)}<i class:plein={i < n}></i>{/each}<span class="petit">{n} sur {NIVEAU_PRET}</span></span>
        </span>
        <span class="petit" aria-hidden="true">›</span>
      </a>
    {:else}
      <a class="carte" href={`${BASE}/parcours`}><span class="voix">Les six réponses sont prêtes.</span></a>
    {/if}
    {#if rdv && rdv.jour}
      <a class="carte ligne" href={`${BASE}/ami/${rdv.id}`}>
        <span class="pastille">{ecran.initiale(rdv)}</span>
        <span class="grand"><b>{ecran.texte(rdv.pas) || 'Rendez-vous'}</b><br><span class="petit">{[heureCourte(rdv.heure), ecran.nom(rdv)].filter(Boolean).join(' · ')}</span></span>
        <b class="petit">{quand(rdv.jour, jour)}</b>
      </a>
    {/if}
  </div>
</Coque>

<style>
  .coeur { width: 37.7%; aspect-ratio: 1; border-radius: 50%; background: var(--encre); color: var(--papier); display: flex; flex-direction: column; align-items: center; justify-content: center; text-decoration: none; }
  .lettre { font-family: var(--serif); font-size: 62px; line-height: 1; }
  .compte { font-size: 12px; font-weight: 600; margin-top: 2px; }
  .autre { width: 80px; height: 44px; }
  .rond { position: absolute; left: 18px; top: 0; width: 44px; height: 44px; box-sizing: border-box; border-radius: 22px; background: var(--carte-papier); border: 1px solid var(--trait); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 19px; color: var(--gris); }
  .nom { position: absolute; top: 48px; left: 0; width: 100%; font-size: 12px; color: var(--gris); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .citation { margin-top: 18px; }
  .ref { margin: 5px 0 18px; }
  .crans { display: flex; align-items: center; gap: 4px; margin-top: 6px; }
  .crans i { width: 26px; height: 5px; border-radius: 3px; background: var(--trait); }
  .crans i.plein { background: var(--encre); }
  .crans .petit { margin-left: 4px; }
</style>
