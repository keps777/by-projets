<script lang="ts">
  // Entraînement : cinq profils fictifs. La première réponse compte.
  import { untrack } from 'svelte';
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { versUtc } from '@core/dates.ts';
  import { BASE } from '../etat.svelte.ts';
  import { appris, noterAppris } from '../depot.ts';
  import { choisirScenarios } from '../entrainement.ts';
  import { SCENARIOS } from '../contenu/scenarios.ts';
  import type { QuestionId } from '../modele.ts';

  let { cible = null }: { cible?: QuestionId | null } = $props();
  let tour = $state(0);
  // La séance ne change pas en route, même quand la progression est écrite.
  const seance = $derived.by(() => { const t = tour; return untrack(() => choisirScenarios(SCENARIOS, appris(), versUtc(aujourdhui()) / 86_400_000 + t, cible)); });
  let rang = $state(0);
  let choix = $state<number | null>(null);
  let justes = $state(0);
  const s = $derived(seance[rang]);
  const LETTRES = 'ABC';

  function choisir(i: number): void {
    if (choix !== null) return;
    choix = i;
    if (s.options[i].bonne) { justes++; noterAppris(s.question, aujourdhui()); }
  }
  function suivant(): void { rang++; choix = null; }
  function recommencer(): void { tour++; rang = 0; choix = null; justes = 0; }
</script>

{#if s}
  <Coque titre={s.qui} surtitre={`Entraînement · ${rang + 1} sur ${seance.length}`} retour={BASE}
    secondaire={{ label: 'Les questions', onclick: () => routeur.aller(`${BASE}/direct`) }}
    action={{ label: 'Suivant', onclick: suivant, desactive: choix === null }}>
    <div class="avance" aria-hidden="true">{#each seance as _, i (i)}<i class:fait={i <= rang}></i>{/each}</div>
    <div class="profil">
      <p class="petit">Profil fictif</p>
      <blockquote>« {s.dit} »</blockquote>
      <p class="petit">{s.contexte}</p>
    </div>
    <h2>Que réponds-tu ?</h2>
    <div class="pile">
      {#each s.options as o, i (o.texte)}
        <button type="button" class="carte ligne" class:bonne={choix !== null && o.bonne} class:choisie={choix === i} aria-pressed={choix === i} onclick={() => choisir(i)}>
          <span class="lettre">{choix !== null && o.bonne ? '✓' : LETTRES[i]}</span>
          <span class="grand">« {o.texte} »{#if choix !== null}<br><span class="petit">{o.retour}</span>{/if}</span>
        </button>
      {/each}
    </div>
  </Coque>
{:else}
  <Coque titre={`${justes} sur ${seance.length}`} surtitre="Entraînement terminé" retour={BASE}
    secondaire={{ label: 'Encore', onclick: recommencer }}
    action={{ label: 'Voir mon parcours', onclick: () => routeur.aller(`${BASE}/parcours`) }}>
    <p class="serif">Une question est prête après une bonne réponse sur trois jours différents.</p>
    <p class="discret">Avec une vraie personne, écoute jusqu’au bout avant de répondre.</p>
  </Coque>
{/if}

<style>
  .avance { display: flex; gap: 4px; margin: -8px 0 16px; }
  .avance i { flex: 1; height: 5px; border-radius: 3px; background: var(--trait); }
  .avance i.fait { background: var(--encre); }
  .profil { padding: 16px 22px; border-radius: 22px; background: var(--encre); color: var(--papier); }
  .profil .petit { margin: 0; color: inherit; opacity: 0.7; }
  blockquote { margin: 18px 0; font-family: var(--serif); font-size: 30px; line-height: 1.2; }
  h2 { font-size: 23px; margin: 22px 0 10px; }
  .lettre { flex: none; width: 34px; height: 34px; border-radius: 17px; background: var(--cadre); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; }
  .carte.choisie { border: 2px solid var(--encre); }
  .carte.bonne .lettre { background: var(--encre); color: var(--papier); }
</style>
