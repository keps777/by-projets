<script lang="ts">
  import { lundiDe } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import Signe from '../../commun/Signe.svelte';
  import Fardeau from '../composants/Fardeau.svelte';
  import VoletFrere from '../composants/VoletFrere.svelte';
  import VoletGeste from '../composants/VoletGeste.svelte';
  import { GESTES, TYPES, type Donnees, type Geste, type TypeGeste } from '../modele.ts';
  import { court, initiale } from '../dates.ts';
  import { garderGeste } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  let { donnees, auj }: { donnees: Donnees; auj: string } = $props();

  let choix = $state<TypeGeste | null>(null);
  let vu = $state<string | null>(null);
  let volet = $state<{ geste: Geste | null } | null>(null);
  let ajout = $state(false);

  const lundi = $derived(lundiDe(auj));
  const nom = (id: string) => donnees.freres.find((f) => f.id === id)?.prenom ?? '';
  const cetteSemaine = $derived(donnees.gestes.filter((g) => g.semaine === lundi && nom(g.frere)));
  const avant = $derived(donnees.gestes.filter((g) => g.semaine < lundi && nom(g.frere)).sort((a, b) => b.semaine.localeCompare(a.semaine)).slice(0, 12));
  const type = $derived<TypeGeste>(choix ?? cetteSemaine.find((g) => !g.fait)?.type ?? cetteSemaine[0]?.type ?? 'porter');
  const info = $derived(GESTES[type]);
  const duType = $derived(cetteSemaine.filter((g) => g.type === type));
  const montre = $derived(duType.find((g) => g.id === vu) ?? duType.find((g) => !g.fait) ?? duType[0] ?? null);

  const action = $derived(
    !donnees.freres.length ? { label: 'Ajouter un frère ou une sœur', onclick: () => (ajout = true) }
    : montre && !montre.fait ? { label: 'C’est fait', onclick: () => garderGeste({ ...montre, fait: auj }) }
    : { label: montre ? 'Choisir un autre geste' : 'Je le fais cette semaine', onclick: () => (volet = { geste: null }) }
  );
  function montrer(g: Geste): void { choix = g.type; vu = g.id; }
</script>

<Coque relief titre={info.titre} surtitre="Les uns les autres" {action} onglets={onglets('entraide')}>
  <Fardeau nom={montre ? nom(montre.frere) : null} charge={montre?.quoi ?? null} fait={!!montre?.fait} />
  <figure class="epaisse inverse parole">
    <blockquote>« {info.verset} »</blockquote>
    <figcaption>{info.ref}</figcaption>
  </figure>
  <div class="entete"><h2>Cette semaine, j’ai choisi de</h2></div>
  <div class="clavier" role="group" aria-label="Le geste">
    {#each TYPES as t (t)}<button type="button" class="touche" aria-pressed={type === t} onclick={() => { choix = t; vu = null; }}><Signe nom={GESTES[t].signe} />{GESTES[t].nom}</button>{/each}
  </div>
  {#each cetteSemaine as g (g.id)}
    <button type="button" class="epaisse" onclick={() => { montrer(g); volet = { geste: g }; }} aria-label={`${GESTES[g.type].nom} : ${g.quoi}, pour ${nom(g.frere)}${g.fait ? ', fait' : ''}. Modifier`}>
      <span class="ligne-carte">
        <span class="pastille" class:fort={!!g.fait}>{initiale(nom(g.frere))}</span>
        <span class="corps"><strong>{g.quoi}</strong><small>{[GESTES[g.type].nom, nom(g.frere), g.detail].filter(Boolean).join(' · ')}</small></span>
        <span class="droite">{g.fait ? 'Fait' : ''}</span>
      </span>
    </button>
  {:else}
    <p class="discret">{donnees.freres.length ? 'Rien de choisi encore : un seul geste, pour une seule personne.' : 'Ajoute d’abord quelqu’un avec qui porter.'}</p>
  {/each}
  {#if avant.length}
    <div class="entete"><h2>Les semaines d’avant</h2></div>
    <ul class="filets liste">
      {#each avant as g (g.id)}
        <li><button type="button" class="rang" onclick={() => (volet = { geste: g })} aria-label={`Modifier : ${g.quoi}, pour ${nom(g.frere)}`}>
          <span><strong>{g.quoi}</strong><small>{GESTES[g.type].nom} · {nom(g.frere)} · semaine du {court(g.semaine, auj)}</small></span>
          <span class="droite">{g.fait ? 'Fait' : 'Pas fait'}</span>
        </button></li>
      {/each}
    </ul>
  {/if}
  {#if volet}<VoletGeste geste={volet.geste} {type} freres={donnees.freres} {auj} onfermer={() => (volet = null)} ongarde={montrer} />{/if}
  {#if ajout}<VoletFrere {auj} onfermer={() => (ajout = false)} />{/if}
</Coque>
