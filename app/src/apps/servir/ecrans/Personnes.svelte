<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import Signe from '../../commun/Signe.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import VoletChoix from '../composants/VoletChoix.svelte';
  import VoletPersonne from '../composants/VoletPersonne.svelte';
  import VoletReponse from '../composants/VoletReponse.svelte';
  import { personnes, prier, soir } from '../depot.ts';
  import { choixDuSoir, initiale, parProchainPas, quandCourt, sousTitre } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const gens = $derived(personnes());
  const lignes = $derived(parProchainPas(gens, auj));
  const ceSoir = $derived(choixDuSoir(gens, soir(), auj));
  let volet = $state<'personne' | 'reponse' | 'choix' | null>(null), qui = $state<string | null>(null);
  const vise = $derived(gens.find((p) => p.id === qui) ?? null);
  const ouvrir = (v: 'personne' | 'reponse' | 'choix', id: string | null = null) => { qui = id; volet = v; };
  const fermer = () => { volet = null; };
</script>

<Coque relief titre="Un pas à la fois" surtitre="Personnes" action={{ label: 'Noter une personne', onclick: () => ouvrir('personne') }} onglets={onglets('personnes')}>
  <section class="epaisse inverse priere" aria-label="Pour qui prier ce soir">
    <div class="haut">
      <h2 class="rubrique">Pour qui prier ce soir</h2>
      {#if gens.length > 1}<button type="button" class="choisir" onclick={() => ouvrir('choix')}>Choisir</button>{/if}
    </div>
    {#if ceSoir.length}
      <div class="visages">
        {#each ceSoir as p (p.id)}
          <button type="button" class="visage" aria-pressed={p.prie === auj} onclick={() => prier(p.id, auj)}>
            <span class="pion">{#if p.prie === auj}<Signe nom="oui" />{:else}{initiale(p.prenom)}{/if}</span>
            <span class="nom">{p.prenom}</span>
          </button>
        {/each}
      </div>
      <p class="aide">{ceSoir.every((p) => p.prie === auj) ? 'Tu as prié pour eux ce soir.' : 'Touche un prénom après avoir prié.'}</p>
    {:else}
      <p class="aide">Les prénoms que tu notes viendront ici.</p>
    {/if}
  </section>
  {#if lignes.length}
    <div class="titre-liste"><h2>Le prochain pas</h2></div>
    {#each lignes as { p, quand } (p.id)}
      <button type="button" class="epaisse ligne-carte personne" onclick={() => ouvrir('personne', p.id)}>
        <span class="pastille" class:rouge={!!p.attend} aria-hidden="true">{initiale(p.prenom)}</span>
        <span class="corps"><strong>{p.prenom}</strong><small>{sousTitre(p)}</small></span>
        {#if quand}<span class="quand" class:passe={quand < auj}>{quandCourt(quand, auj)}</span>{/if}
      </button>
    {/each}
  {:else}
    <div class="epaisse">Un prénom, une étape, un prochain pas. Rien de sensible.</div>
  {/if}
</Coque>
<VoletPersonne ouvert={volet === 'personne'} p={vise} onfermer={fermer} onecrire={(id) => ouvrir('reponse', id)} />
<VoletReponse ouvert={volet === 'reponse'} p={vise} onfermer={fermer} />
<VoletChoix ouvert={volet === 'choix'} personnes={gens} choisis={ceSoir} {auj} onfermer={fermer} />
