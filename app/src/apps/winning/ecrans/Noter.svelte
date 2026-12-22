<script lang="ts">
  // Noter en quelques secondes : où en est la personne, son prénom, la prochaine étape.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { toasts } from '../../../ui/toast.svelte.ts';
  import { ETAPES, SUITES_PROPOSEES, quand, type Etape } from '../logique.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { noterConversation, offres, personne, personnes, projets } from '../depot.ts';
  import { onglets } from '../onglets.ts';
  import Pousse from './Pousse.svelte';

  let { id }: { id: string | null } = $props();
  // svelte-ignore state_referenced_locally
  let choisie = $state(id);
  const fiche = $derived(choisie ? personne(choisie) : null);
  // svelte-ignore state_referenced_locally
  let prenom = $state((id && personne(id)?.prenom) || '');
  let etape = $state<Etape>('seme');
  let suite = $state(''), autre = $state(false), jour = $state(''), heure = $state('');
  let projet = $state<string | null>(null), minutes = $state(0);
  const don = routeur.params.get('don');
  const objet = $derived(don ? offres().find((o) => o.id === don)?.recu ?? null : null);
  const connues = $derived(id || choisie ? [] : personnes().filter((p) => p.v.prenom.toLocaleLowerCase('fr').startsWith(prenom.trim().toLocaleLowerCase('fr'))).slice(0, 6));

  function garder() {
    const texte = suite.trim() || (jour ? 'Revoir' : '');
    const nom = prenom.trim() || fiche?.prenom || '';
    const qui = noterConversation({ personne: choisie, prenom: nom, etape, projet, minutes, don: objet,
      suite: texte ? { texte, jour: jour || null, heure: heure || null } : null });
    toasts.dire(qui ? 'Gardé dans ton cahier.' : 'Conversation comptée.');
    routeur.aller(qui ? `/winning/personne/${qui}` : '/winning', true);
  }
</script>

<Coque titre="Où en est la personne ?" retour="/winning/cahier" onglets={onglets('cahier')} action={{ label: 'Garder dans mon cahier', onclick: garder }}>
  <div class="etapes" role="group" aria-label="Étape">
    {#each ETAPES as e (e.cle)}
      <button type="button" aria-pressed={etape === e.cle} onclick={() => (etape = e.cle)}>
        <span class="point" aria-hidden="true"></span><Pousse etape={e.cle} /><span>{e.nom}</span>
      </button>
    {/each}
  </div>

  <div class="formulaire bloc">
    <label>Prénom seulement<input class="champ" bind:value={prenom} autocomplete="off" autocapitalize="words" maxlength="40" placeholder="Facultatif" /></label>
    {#if connues.length}
      <div class="puces" aria-label="Déjà dans ton cahier">
        {#each connues as p (p.id)}<button type="button" class="puce" aria-pressed="false" onclick={() => { choisie = p.id; prenom = p.v.prenom; }}>{p.v.prenom}</button>{/each}
      </div>
    {:else if choisie && !id}
      <button type="button" class="lien gris" onclick={() => { choisie = null; prenom = ''; }}>C’est une autre personne</button>
    {/if}
  </div>

  <div class="bloc">
    <p class="rubrique">Prochaine étape</p>
    {#if fiche?.suite}<p class="note actuelle">Prévu : {fiche.suite.texte} {quand(fiche.suite, aujourdhui())}</p>{/if}
    <div class="puces">
      {#each SUITES_PROPOSEES as s (s)}<button type="button" class="puce" aria-pressed={!autre && suite === s} onclick={() => { suite = !autre && suite === s ? '' : s; autre = false; }}>{s}</button>{/each}
      <button type="button" class="puce" aria-pressed={autre} onclick={() => { autre = !autre; suite = ''; }}>Autre</button>
    </div>
    {#if autre}<input class="champ sous" aria-label="Autre prochaine étape" bind:value={suite} maxlength="60" />{/if}
    {#if suite || jour}
      <div class="quand">
        <label>Quand<input class="champ" type="date" bind:value={jour} /></label>
        <label>Heure<input class="champ" type="time" bind:value={heure} /></label>
      </div>
    {/if}
  </div>

  {#if projets().length}
    <div class="bloc">
      <p class="rubrique">Où tu sèmes</p>
      <div class="puces">{#each projets() as p (p.id)}<button type="button" class="puce" aria-pressed={projet === p.id} onclick={() => (projet = projet === p.id ? null : p.id)}>{p.v.nom}</button>{/each}</div>
    </div>
  {/if}
  <div class="bloc">
    <p class="rubrique">Temps passé (au rapport)</p>
    <div class="puces">{#each [5, 15, 30, 60] as m (m)}<button type="button" class="puce" aria-pressed={minutes === m} onclick={() => (minutes = minutes === m ? 0 : m)}>{m} min</button>{/each}</div>
  </div>
  <p class="note centre bloc">{objet ? `${objet} : laissé. ` : ''}Note privée, rien de sensible. L’étape n’est pas rattachée au prénom.</p>
</Coque>

<style>
  .etapes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
  .etapes button { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 10px 2px 12px; background: none; border: 1.5px solid transparent; border-radius: 16px; color: var(--gris); font-size: 13px; font-weight: 600; }
  .etapes button[aria-pressed='true'] { background: var(--carte-papier); border-color: var(--encre); color: var(--encre); }
  .point { width: 12px; height: 12px; border-radius: 6px; }
  [aria-pressed='true'] .point { background: var(--rouge); }
  .sous { margin-top: 10px; }
  .quand { display: grid; grid-template-columns: 1.4fr 1fr; gap: 10px; margin-top: 10px; }
  .quand label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--gris); min-width: 0; }
  .quand input { min-width: 0; min-height: 46px; }
  .actuelle { margin-bottom: 8px; }
</style>
