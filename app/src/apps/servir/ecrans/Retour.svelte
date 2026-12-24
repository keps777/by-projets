<script lang="ts">
  // Le formulaire « après la conversation » (spec §34). Il se remplit à sa création.
  import { untrack } from 'svelte';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Oter from '../composants/Oter.svelte';
  import { garderConversation, garderPersonne, oterConversation, personnes } from '../depot.ts';
  import { moisCourt } from '../logique.ts';
  import { SERVIR, SUITES, type Conversation, type Suite } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  let { c = null, pour = null }: { c?: Conversation | null; pour?: string | null } = $props();
  const NOUVEAU = '+';
  const gens = $derived([...personnes()].sort((a, b) => a.prenom.localeCompare(b.prenom, 'fr')));

  const depart = untrack(() => ({ c, qui: c?.personne ?? pour ?? personnes().sort((a, b) => Number(!!b.attend) - Number(!!a.attend) || (a.attend ?? '').localeCompare(b.attend ?? ''))[0]?.id ?? NOUVEAU }));
  let qui = $state(depart.qui), prenom = $state(''), suite = $state<Suite>(depart.c?.suite ?? 'continuer');
  let jour = $state(depart.c?.jour ?? aujourdhui()), entendu = $state(depart.c?.entendu ?? ''), dit = $state(depart.c?.dit ?? '');
  let pas = $state(depart.c?.pas ?? ''), quand = $state(depart.c?.quand ?? ''), vus = $state(depart.c?.vus ?? false);
  let minutes = $state(depart.c?.minutes ? String(depart.c.minutes) : ''), question = $state('');

  const nouveau = $derived(qui === NOUVEAU || !gens.some((p) => p.id === qui));
  const pret = $derived((nouveau ? !!prenom.trim() : true) && !!(entendu.trim() || dit.trim() || pas.trim() || question.trim() || vus));

  function garder(): void {
    if (!pret) return;
    const personne = nouveau ? garderPersonne({ prenom, stade: 'repondu', pas: '', quand: null, attend: null, question: '' }) : qui;
    if (!personne) return;
    garderConversation({ id: c?.id, personne, jour: jour || aujourdhui(), suite, entendu, dit, pas, quand: quand || null, vus, minutes: Number(minutes) || 0, question });
    dire('Gardé au cahier.');
    routeur.retour('/servir/cahier');
  }
</script>

<Coque relief titre="Comment ça s’est passé&nbsp;?" retour="/servir/cahier" action={{ label: 'Garder', onclick: garder, desactive: !pret }} onglets={onglets('cahier')}>
  <div class="formulaire retour-form">
    {#if gens.length}
      <label><span class="rubrique">Avec qui</span>
        <select class="champ" bind:value={qui} disabled={!!c}>
          {#each gens as p (p.id)}<option value={p.id}>{p.prenom}</option>{/each}
          <option value={NOUVEAU}>Quelqu’un de nouveau</option>
        </select>
      </label>
    {/if}
    {#if nouveau}<label><span class="rubrique">Son prénom</span><input class="champ" bind:value={prenom} maxlength="30" autocomplete="off" /></label>{/if}
    <div class="clavier suites" role="group" aria-label="La suite">
      {#each SUITES as s (s.id)}<button type="button" class="touche" aria-pressed={suite === s.id} onclick={() => (suite = s.id)}>{s.nom}</button>{/each}
    </div>
    <label><span class="rubrique">Ce que j’ai entendu</span><textarea class="champ" rows="3" bind:value={entendu} maxlength="1500"></textarea></label>
    {#if suite === 'question' && !c}
      <label><span class="rubrique">Sa question, si tu dois encore y répondre</span><textarea class="champ" rows="2" bind:value={question} maxlength="300"></textarea></label>
    {/if}
    <label><span class="rubrique">Ce que j’ai dit</span><textarea class="champ" rows="2" bind:value={dit} maxlength="1500"></textarea></label>
    <label><span class="rubrique">Le prochain pas</span><textarea class="champ" rows="2" bind:value={pas} maxlength="120"></textarea></label>
    <label class="epaisse ligne-carte prevu">
      <span class="jour" aria-hidden="true"><b>{quand ? moisCourt(quand) : 'Jour'}</b><span>{quand ? Number(quand.slice(8)) : '–'}</span></span>
      <span class="corps"><strong>Le jour prévu</strong><input type="date" bind:value={quand} aria-label="Le jour prévu" /></span>
    </label>
    {#if quand}<button type="button" class="lien gris gauche" onclick={() => (quand = '')}>Sans date</button>{/if}
    <label class="coche"><input type="checkbox" bind:checked={vus} /><span>Nous nous sommes vus en personne</span></label>
    <div class="deux">
      <label><span class="rubrique">Conversation du</span><input class="champ" type="date" bind:value={jour} max={aujourdhui()} /></label>
      <label><span class="rubrique">Minutes au rapport</span><input class="champ" inputmode="numeric" bind:value={minutes} placeholder="Facultatif" maxlength="3" autocomplete="off" /></label>
    </div>
    <p class="discret">Garde seulement ce que la personne accepterait : ni santé, ni famille, ni numéro.</p>
    {#if c}<Oter label="Supprimer cette page" onoter={() => { oterConversation(c!.id); routeur.retour('/servir/cahier'); }} />{/if}
  </div>
  <figure class="citation"><blockquote>« {SERVIR.texte} »</blockquote><figcaption>{SERVIR.ref}</figcaption></figure>
</Coque>
