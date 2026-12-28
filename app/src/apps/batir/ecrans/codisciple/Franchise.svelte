<script lang="ts">
  // Chaque semaine, des questions franches ; je choisis ce que j'envoie.
  import { ajouterJours, lundiDe } from '@core/dates.ts';
  import Coque from '../../../commun/Coque.svelte';
  import { dire } from '../../../../ui/toast.svelte.ts';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Message, { type Brouillon } from '../../composants/Message.svelte';
  import Note from '../../composants/Note.svelte';
  import { huitSemaines, jAiRepondu, messageFranchise, QUESTIONS_FRANCHES } from '../../codisciple.ts';
  import { franchiseDe, franchises, repondre } from '../../depot.ts';
  import { jourEnMots, nomDe } from '../../logique.ts';
  import { prenom } from '../../magasin.ts';
  import { onglets } from '../../onglets.ts';

  const auj = $derived(aujourdhui());
  const lundi = $derived(lundiDe(auj));
  const nom = $derived(nomDe(prenom()));
  const f = $derived(franchiseDe(lundi));
  const semaines = $derived(huitSemaines(franchises.tous(), lundi));
  const deux = $derived(semaines.filter((s) => s.deux).length);
  const avant = $derived(franchiseDe(ajouterJours(lundi, -7)));
  let brouillon = $state<Brouillon | null>(null);

  const noter = (semaine: string) => { const x = franchiseDe(semaine); franchises.garder({ ...x, luiARepondu: !x.luiARepondu }); };
  function envoyer() {
    (document.activeElement as HTMLElement | null)?.blur?.();
    if (!jAiRepondu(franchiseDe(lundi))) { dire('Réponds d’abord à une question, ou écris un mot'); return; }
    brouillon = { titre: `Mes réponses à ${nom}`, texte: messageFranchise(franchiseDe(lundi)), note: 'Efface ce que tu préfères dire de vive voix. Rien ne part sans toi.' };
  }
</script>

<Coque relief surtitre={`${nom} et Moi`} titre="La franchise" onglets={onglets('franchise')}>
  <p class="discret bt-intro">Chaque semaine, chacun répond. Sans maquillage.</p>
  <section class="epaisse" aria-label="Les questions de la semaine">
    {#each QUESTIONS_FRANCHES as q, i (q)}
      <div class="bt-rang-b" role="group" aria-label={q}>
        <span class="bt-q">{q}</span>
        <button type="button" class="bt-on" aria-pressed={f.oui[i] === true} onclick={() => repondre(lundi, i, true)}>Oui</button>
        <button type="button" class="bt-on" aria-pressed={f.oui[i] === false} onclick={() => repondre(lundi, i, false)}>Non</button>
      </div>
    {/each}
  </section>

  {#key lundi}
    <Note titre={`Ce que j’ai à dire à ${nom}`} valeur={f.mot} placeholder="Écris franchement, avec douceur…" garder={(mot) => franchises.garder({ ...franchiseDe(lundi), mot })} />
  {/key}
  <button type="button" class="bt-envoyer" onclick={envoyer}>Envoyer mes réponses à {nom}</button>

  <h2>Nos 8 dernières semaines</h2>
  <section class="epaisse" aria-label="Nos 8 dernières semaines">
    <div class="bt-points">
      {#each semaines as s (s.semaine)}<span class="bt-point" class:bt-ok={s.deux} role="img" aria-label={`Semaine du ${jourEnMots(s.semaine, auj)} : ${s.deux ? 'tous les deux' : 'pas tous les deux'}`}>{s.deux ? '✓' : ''}</span>{/each}
    </div>
    <p class="discret">{deux} sur 8 où nous avons tous les deux répondu</p>
    <div class="bt-rang-b">
      <button type="button" class="bt-case-b" role="checkbox" aria-checked={!!f.luiARepondu} aria-label={`${nom} a répondu cette semaine`} onclick={() => noter(lundi)}><span>{f.luiARepondu ? '✓' : ''}</span></button>
      <button type="button" class="bt-texte" onclick={() => noter(lundi)}>{nom} a répondu cette semaine<small>C’est toi qui le notes.</small></button>
    </div>
    {#if jAiRepondu(avant) && !avant.luiARepondu}<button type="button" class="bt-ajout" onclick={() => noter(avant.id)}>+ {nom} a aussi répondu la semaine passée</button>{/if}
  </section>
</Coque>

<Message {brouillon} onfermer={() => (brouillon = null)} />

<style>
  .bt-q { flex: 1; font: 500 15px/1.35 var(--sans); }
  .bt-rang-b[role='group'] { min-height: 52px; }
  .bt-on { flex: none; min-width: 48px; min-height: 40px; border: 1px solid var(--r-bord); border-radius: 10px; background: none; color: var(--encre); font: 13px var(--sans); cursor: pointer; }
  .bt-on[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); font-weight: 600; }
  .bt-envoyer { width: 100%; min-height: 52px; margin: 0 0 18px; border: 0; border-radius: 16px; background: var(--encre); color: var(--papier); font: 600 15px var(--sans); box-shadow: 0 6px 0 var(--r-tranche-inv); cursor: pointer; }
  .bt-points { display: flex; justify-content: space-between; }
  .bt-point { width: 26px; height: 26px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border: 1px solid var(--r-bord); border-radius: 8px; background: var(--r-creux); font-size: 14px; }
  .bt-point.bt-ok { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .bt-points + p { margin: 10px 0 8px; font-size: 13px; }
</style>
