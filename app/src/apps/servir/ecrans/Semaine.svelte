<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import Signe from '../../commun/Signe.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Escalier from '../composants/Escalier.svelte';
  import VoletChiffres from '../composants/VoletChiffres.svelte';
  import VoletPersonne from '../composants/VoletPersonne.svelte';
  import VoletReponse from '../composants/VoletReponse.svelte';
  import VoletVersets from '../composants/VoletVersets.svelte';
  import VoletVocal from '../composants/VoletVocal.svelte';
  import { chiffresDe, chiffresPasses, personnes } from '../depot.ts';
  import { duree, enAttente, entonnoir, initiale } from '../logique.ts';
  import { SERVIR, STADES, type Personne, type Stade, type Verset } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const gens = $derived(personnes());
  const attente = $derived(enAttente(gens));
  const premier = $derived(attente[0] ?? null);
  const marches = $derived(entonnoir(gens, chiffresDe(auj)));
  const pions = $derived.by(() => {
    const r: Partial<Record<Stade, string>> = {};
    const ordre = [...attente, ...gens.filter((p) => !p.attend).sort((a, b) => b.cree - a.cree)];
    for (const s of STADES) { const p = ordre.find((x) => x.stade === s.id); if (p) r[s.id] = initiale(p.prenom); }
    return r;
  });

  type Ouvert = 'chiffres' | 'personne' | 'reponse' | 'vocal' | 'versets' | null;
  let volet = $state<Ouvert>(null), avec = $state<Verset | null>(null), qui = $state<string | null>(null), nouvelle = $state(false);
  // La personne visée reste la même après « J'ai répondu », le temps que le volet se ferme.
  const vise = $derived<Personne | null>(gens.find((p) => p.id === qui) ?? null);
  function ouvrir(v: Ouvert, p: Personne | null = premier, verset: Verset | null = null) { qui = p?.id ?? null; avec = verset; nouvelle = false; volet = v; }
  const noter = () => { ouvrir('personne', null); nouvelle = true; };
  const fermer = () => { volet = null; };
  const action = $derived(premier
    ? { label: `Répondre à ${premier.prenom}`, onclick: () => ouvrir('reponse') }
    : { label: 'Noter une personne', onclick: noter });
</script>

<Coque relief titre={premier ? 'Qui attend ta réponse\u00a0?' : gens.length ? 'Personne n’attend.' : 'Par qui commencer\u00a0?'} surtitre="Servir · EN VRAI" {action} onglets={onglets('semaine')}>
  <button type="button" class="marches" onclick={() => ouvrir('chiffres', null)} aria-label="Corriger les chiffres de la semaine">
    <Escalier {marches} {pions} />
  </button>
  {#if premier}
    <button type="button" class="epaisse attente" onclick={() => ouvrir('personne')} aria-label="La fiche de {premier.prenom}">
      <span class="tete"><span class="prenom">{premier.prenom}</span><span class="depuis">{duree(premier.attend!, auj)}</span></span>
      <span class="sa-question">{premier.question ? `« ${premier.question} »` : 'Attend ta réponse.'}</span>
    </button>
    {#if attente.length > 1}<p class="discret autres"><a href="/servir/personnes">{attente.length - 1 === 1 ? '1 autre personne attend' : `${attente.length - 1} autres personnes attendent`}</a></p>{/if}
    <div class="clavier">
      <button type="button" class="touche active" onclick={() => ouvrir('reponse')}><Signe nom="bulle" taille={26} />Écrire</button>
      <button type="button" class="touche" onclick={() => ouvrir('vocal')}><Signe nom="micro" taille={26} />Vocal</button>
      <button type="button" class="touche" onclick={() => ouvrir('versets')}><Signe nom="carnet" taille={26} />Versets</button>
    </div>
  {:else}
    <div class="epaisse">
      {#if gens.length}Aucune question ne reste sans réponse.{:else}Note un prénom et sa question : l’escalier se remplit à mesure que tu avances avec chacun.{/if}
    </div>
    <div class="clavier">
      <button type="button" class="touche" onclick={() => routeur.aller('/servir/retour')}><Signe nom="plume" taille={26} />Conversation</button>
      <button type="button" class="touche" onclick={noter}><Signe nom="plus" taille={26} />Personne</button>
      <button type="button" class="touche" onclick={() => ouvrir('versets', null)}><Signe nom="carnet" taille={26} />Versets</button>
    </div>
  {/if}
  <figure class="citation"><blockquote>« {SERVIR.texte} »</blockquote><figcaption>{SERVIR.ref}</figcaption></figure>
</Coque>

<VoletChiffres ouvert={volet === 'chiffres'} {marches} passes={chiffresPasses(auj)} {auj} onfermer={fermer} />
<VoletPersonne ouvert={volet === 'personne'} p={nouvelle ? null : vise} onfermer={fermer} onecrire={(id) => ouvrir('reponse', gens.find((p) => p.id === id) ?? null)} />
<VoletReponse ouvert={volet === 'reponse'} p={vise} {avec} onfermer={fermer} />
<VoletVocal ouvert={volet === 'vocal'} p={vise} onfermer={fermer} />
<VoletVersets ouvert={volet === 'versets'} pour={vise?.prenom ?? null} onrepondre={(v) => ouvrir('reponse', vise, v)} onfermer={fermer} />
