<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Rang from '../composants/Rang.svelte';
  import Trait from '../composants/Trait.svelte';
  import TexteBiblique from '../composants/TexteBiblique.svelte';
  import VoletDisciple from '../composants/VoletDisciple.svelte';
  import VoletRencontre from '../composants/VoletRencontre.svelte';
  import { PAS, type Donnees, type Rencontre } from '../modele.ts';
  import { aConfirmer, aVenir, enCoursLe, engagementDe, joursDe, leconSuivante, leconsFaites, libellePas, pasEnCours, tenus } from '../logique.ts';
  import { arbre } from '../lignee.ts';
  import { heureMots, long, proche } from '../dates.ts';
  import { garderEngagement, garderRencontre } from '../depot.svelte.ts';
  import { seance } from '../seance.svelte.ts';
  import { onglets } from '../onglets.ts';

  let { donnees, auj }: { donnees: Donnees; auj: string } = $props();

  const de = (id: string) => donnees.disciples.find((d) => d.id === id);
  const prevues = $derived(aVenir(donnees.rencontres, auj).filter((r) => de(r.disciple)));
  const retard = $derived(aConfirmer(donnees.rencontres, auj).filter((r) => de(r.disciple)));
  const enChrono = $derived(donnees.rencontres.find((r) => r.id === seance.courante?.rencontre && !r.faite && de(r.disciple)));
  const prochaine = $derived(enChrono ?? prevues[0] ?? null);
  const suivantes = $derived(prevues.filter((r) => r.id !== prochaine?.id).slice(0, 2));
  const d = $derived(prochaine ? de(prochaine.disciple)! : null);
  const lecon = $derived.by(() => {
    if (!prochaine || !d) return null;
    return donnees.lecons.find((l) => l.id === prochaine.lecon) ?? leconSuivante(donnees.lecons, leconsFaites(donnees.rencontres, d.id), pasEnCours(d));
  });
  const engagement = $derived(d ? engagementDe(donnees.engagements, d.id, auj) : null);
  const ligne = $derived(arbre(donnees.disciples));
  const aEcrire = $derived(donnees.engagements.filter((e) => e.mot && !e.motFait && e.mot <= auj && de(e.disciple)));
  const aPrier = $derived(donnees.engagements.filter((e) => e.priere && enCoursLe(e, auj) && de(e.disciple)).sort((a, b) => a.priere.localeCompare(b.priere)));

  let nouveauDisciple = $state(false);
  let volet = $state<{ rencontre: Rencontre | null; disciple: string | null } | null>(null);
  let lire = $state(false);

  const titre = $derived(!donnees.disciples.length ? 'Faire des disciples.' : d ? `Voir ${d.prenom}` : 'Qui voir ?');

  function ouvrir(): void {
    if (!prochaine) return;
    if (!prochaine.lecon && lecon) garderRencontre({ ...prochaine, lecon: lecon.id });
    seance.ouvrir(prochaine.id, auj);
    routeur.aller(`/disciple/rencontre/${prochaine.id}`);
  }
  const action = $derived(
    !donnees.disciples.length ? { label: 'Ajouter un disciple', onclick: () => (nouveauDisciple = true) }
    : prochaine ? { label: enChrono ? 'Reprendre la rencontre' : 'Ouvrir la rencontre', onclick: ouvrir }
    : { label: 'Prévoir une rencontre', onclick: () => (volet = { rencontre: null, disciple: null }) }
  );
</script>

<Coque {titre} surtitre={long(auj)} {action} onglets={onglets('jour')}>
  <div class="fd">
    {#if !donnees.disciples.length}
      <div class="carte vide">
        <p class="ecriture">« Et ce que tu as entendu de moi en présence de beaucoup de témoins, confie-le à des hommes fidèles, qui soient capables de l’enseigner aussi à d’autres. »</p>
        <p class="sous">2 Timothée 2:2 · Louis Segond 1910</p>
      </div>
      <p class="discret">Commence par une personne : son prénom suffit. Tout reste privé.</p>
    {:else if prochaine && d}
      <div class="pile">
        {#each [...suivantes].reverse() as s, i (s.id)}
          <button type="button" class="derriere" style:margin={`0 ${(suivantes.length - i) * 18}px`} onclick={() => (volet = { rencontre: s, disciple: null })}>{proche(s.jour, auj)} · {de(s.disciple)?.prenom}</button>
        {/each}
        <button type="button" class="devant" onclick={() => (volet = { rencontre: prochaine, disciple: null })} aria-label={`Rencontre avec ${d.prenom}, ${proche(prochaine.jour, auj)}`}>
          <span class="haut">
            <span class="initiale">{d.prenom.charAt(0).toUpperCase()}</span>
            <span class="qui"><span class="prenom">{d.prenom}</span><span class="sous">{libellePas(d)}</span></span>
            {#if prochaine.jour === auj}<span class="point-rouge" aria-hidden="true"></span>{/if}
          </span>
          <span class="quand">
            <span class="grand">{prochaine.heure && prochaine.jour === auj ? heureMots(prochaine.heure) : proche(prochaine.jour, auj)}</span>
            <span class="lieu">{[prochaine.jour !== auj ? heureMots(prochaine.heure) : '', prochaine.lieu].filter(Boolean).join(' · ')}</span>
          </span>
          <span class="barres" aria-hidden="true">{#each PAS as p, i (p)}<i class:fait={i < d.faits.length} class:ici={i === d.faits.length}></i>{/each}</span>
          <span class="bas"><span class="sous">Leçon</span><span class="titre-lecon">{lecon?.titre ?? 'À choisir'}</span></span>
        </button>
      </div>
    {/if}

    {#if donnees.disciples.length}
      <ul>
        {#if prochaine && d}
          <li>
            {#if lecon?.passage}
              <Rang titre={`Lire ${lecon.passage}`} sous="Préparer la leçon" valeur={`${lecon.minutes} min`} onclick={() => (lire = true)}>
                {#snippet pastille()}<Trait nom="livre" />{/snippet}
              </Rang>
            {:else}
              <Rang titre="Préparer la leçon" sous={lecon?.titre ?? 'Aucune leçon encore'} href={`/disciple/lecons?d=${d.id}`}>
                {#snippet pastille()}<Trait nom="livre" />{/snippet}
              </Rang>
            {/if}
          </li>
        {/if}
        {#if engagement && d}
          <li>
            <Rang titre="Ses pas de la semaine" sous={engagement.action} valeur={`${tenus(engagement)} / ${joursDe(engagement).length}`} href="/disciple/engagements">
              {#snippet pastille()}<Trait nom="coche" />{/snippet}
            </Rang>
          </li>
        {/if}
        {#each aPrier as e (e.id)}
          <li>
            <Rang titre={`Prier pour ${de(e.disciple)!.prenom}`} sous="Mon pas à moi" valeur={heureMots(e.priere)} href={`/disciple/d/${e.disciple}`}>
              {#snippet pastille()}<Trait nom="coeur" />{/snippet}
            </Rang>
          </li>
        {/each}
        {#each aEcrire as e (e.id)}
          <li>
            <Rang titre={`Écrire un mot à ${de(e.disciple)!.prenom}`} sous="Touche quand c’est fait" valeur={proche(e.mot, auj)} label={`C’est écrit : ${de(e.disciple)!.prenom}`} onclick={() => garderEngagement({ ...e, motFait: true })}>
              {#snippet pastille()}<Trait nom="plume" />{/snippet}
            </Rang>
          </li>
        {/each}
        {#each retard as r (r.id)}
          <li>
            <Rang titre={`${de(r.disciple)!.prenom} : a-t-elle eu lieu ?`} sous="Rencontre à confirmer" valeur={proche(r.jour, auj)} onclick={() => (volet = { rencontre: r, disciple: null })}>
              {#snippet pastille()}?{/snippet}
            </Rang>
          </li>
        {/each}
        <li>
          <Rang titre="Ma lignée" sous={`${ligne.generations} génération${ligne.generations > 1 ? 's' : ''}`} valeur={String(donnees.disciples.length)} href="/disciple/lignee">
            {#snippet pastille()}<Trait nom="lignee" />{/snippet}
          </Rang>
        </li>
      </ul>
      {#if prochaine}<div class="centre"><button type="button" class="lien" onclick={() => (volet = { rencontre: null, disciple: null })}>Prévoir une autre rencontre</button></div>{/if}
    {/if}
  </div>

  <VoletDisciple ouvert={nouveauDisciple} {donnees} {auj} onfermer={() => (nouveauDisciple = false)} />
  <VoletRencontre ouvert={volet !== null} rencontre={volet?.rencontre} disciple={volet?.disciple} {donnees} {auj} onfermer={() => (volet = null)} />
  <Volet ouvert={lire && !!lecon} onfermer={() => (lire = false)} label="La leçon">
    {#if lecon}
      <div class="fd">
        <h2>{lecon.titre}</h2>
        <TexteBiblique passage={lecon.passage} />
        {#if lecon.question}<p class="discret">À demander : {lecon.question}</p>{/if}
        {#if d}<a class="lien" href={`/disciple/lecons?d=${d.id}`}>Toutes les leçons</a>{/if}
      </div>
    {/if}
  </Volet>
</Coque>

<style>
  .pile { display: flex; flex-direction: column; margin-top: -4px; }
  .derriere { display: block; min-height: 44px; margin-bottom: -4px; padding: 0 22px 2px; text-align: left; background: var(--carte-papier); border: 1px solid var(--trait); border-radius: 20px 20px 0 0; font-size: 13px; font-weight: 600; color: var(--encre); }
  .derriere:first-child:not(:nth-last-child(2)) { background: var(--papier); color: var(--gris); }
  .devant { display: flex; flex-direction: column; gap: 14px; width: 100%; padding: 22px; text-align: left; background: var(--cadre); border: 1px solid var(--moyen); border-radius: 24px; color: var(--encre); }
  .haut { display: flex; align-items: center; gap: 16px; }
  .initiale { flex: none; width: 68px; height: 68px; border-radius: 34px; background: var(--encre); color: var(--papier); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 34px; font-weight: 500; }
  .qui { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .prenom { font-family: var(--serif); font-size: 30px; font-weight: 500; line-height: 1.1; overflow-wrap: anywhere; }
  .sous { font-size: 14px; color: var(--gris); }
  .point-rouge { flex: none; align-self: flex-start; width: 14px; height: 14px; border-radius: 7px; background: var(--rouge); }
  .quand { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding-bottom: 16px; border-bottom: 1px solid var(--trait); }
  .grand { font-family: var(--serif); font-size: 58px; font-weight: 500; line-height: 1; }
  .lieu { max-width: 45%; text-align: right; font-size: 14px; color: var(--gris); overflow-wrap: anywhere; }
  .barres { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; }
  .barres i { height: 8px; border-radius: 4px; background: var(--trait); }
  .barres i.fait { background: var(--encre); }
  .barres i.ici { background: var(--moyen); }
  .bas { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
  .titre-lecon { font-family: var(--serif); font-size: 21px; font-weight: 500; text-align: right; min-width: 0; overflow-wrap: anywhere; }
  h2 { margin: 0; font-size: 26px; }
</style>
