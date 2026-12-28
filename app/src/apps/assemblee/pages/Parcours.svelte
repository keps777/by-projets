<script lang="ts">
  // Le parcours : ce qui a été vécu, et la multiplication (spec §43).
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Barres from '../composants/Barres.svelte';
  import Multiplication from '../composants/Multiplication.svelte';
  import { noterPassee, personnes, reglage, rencontres } from '../depot.ts';
  import { bilan, tenues } from '../logique.ts';
  import { SANS_MULTIPLICATION } from '../modele.ts';
  import { jourTitre } from '../textes.ts';
  import { onglets } from '../onglets.ts';

  const g = $derived(reglage());
  const passees = $derived(tenues(rencontres()));
  const b = $derived(bilan(passees));
  const chiffres = $derived([
    { n: b.tenues, nom: b.tenues > 1 ? 'rencontres' : 'rencontre' },
    { n: b.moyenne.toLocaleString('fr-CA'), nom: 'présents en moyenne' },
    { n: b.nouveaux, nom: b.nouveaux > 1 ? 'nouveaux' : 'nouveau' },
    { n: b.decisions, nom: b.decisions > 1 ? 'décisions' : 'décision' },
    { n: b.baptemes, nom: b.baptemes > 1 ? 'baptêmes' : 'baptême' }
  ]);
  const recentes = $derived([...passees].reverse());
  let toutVoir = $state(false);

  let noter = $state(false);
  let jour = $state(aujourdhui());
  function valider(e: SubmitEvent) {
    e.preventDefault();
    if (jour && jour <= aujourdhui()) routeur.aller(`/assemblee/vivre/${noterPassee(jour)}`);
  }
</script>

<Coque titre="Grandir." surtitre={g?.nom || 'Parcours'} relief action={{ label: 'Noter une rencontre passée', onclick: () => (noter = true) }} onglets={onglets('parcours')}>
  {#if passees.length}
    <Barres rencontres={passees} />
    <dl>
      {#each chiffres as c, i (i)}<div class="epaisse"><dt>{c.nom}</dt><dd>{c.n}</dd></div>{/each}
    </dl>
  {:else}
    <p class="ecriture">« Et le Seigneur ajoutait chaque jour à l’Église ceux qui étaient sauvés. »</p>
    <p class="discret">Actes 2:47</p>
    <p class="discret explication">Après ta première rencontre, tu verras ici les présences, les nouveaux, les décisions et les baptêmes.</p>
  {/if}

  {#if g}
    <Multiplication m={g.multiplication ?? SANS_MULTIPLICATION} personnes={personnes()} />
  {/if}

  {#if recentes.length}
    <h2 class="rubrique a-etiq">Les rencontres</h2>
    <ul class="a-liste filets">
      {#each toutVoir ? recentes : recentes.slice(0, 6) as r (r.id)}
        <li>
          <a class="a-rang" href="/assemblee/vivre/{r.id}">
            <span class="corps"><b>{jourTitre(r.jour)}</b>{#if r.fait}<small class="fait">{r.fait}</small>{/if}</span>
            <span class="a-fin">{r.presents.length} présent{r.presents.length > 1 ? 's' : ''} ›</span>
          </a>
        </li>
      {/each}
    </ul>
    {#if !toutVoir && recentes.length > 6}<div class="a-liens"><button type="button" class="lien" onclick={() => (toutVoir = true)}>Voir les {recentes.length} rencontres</button></div>{/if}
  {/if}

  <!-- Les feuilles restent dans .signet pour en garder le thème. -->
  {#if noter}
    <Volet ouvert onfermer={() => (noter = false)} label="Rencontre passée">
      <form class="forme" onsubmit={valider}>
        <h2>Quel jour ?</h2>
        <label>Jour<input type="date" class="champ" bind:value={jour} max={aujourdhui()} required /></label>
        <button type="submit" class="valider" disabled={!jour || jour > aujourdhui()}>Continuer</button>
      </form>
    </Volet>
  {/if}
</Coque>

<style>
  dl { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 14px 10px; margin: 0 0 8px; }
  dl .epaisse { grid-column: span 2; margin: 0; padding: 12px; display: flex; flex-direction: column-reverse; justify-content: flex-end; }
  dl .epaisse:nth-child(-n + 2) { grid-column: span 3; }
  dt { font-size: 13px; color: var(--gris); line-height: 1.3; }
  dd { margin: 0; font-family: var(--serif); font-size: 34px; line-height: 1.1; }
  .explication { margin-top: 24px; line-height: 1.55; }
  .fait { display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
</style>
