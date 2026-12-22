<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dateLongue, dateCourte } from '../dates.ts';
  import { entrees, personne } from '../depot.ts';
  import { GENRES, type Genre } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const demande = routeur.params.get('genre');
  let genre = $state<Genre>(GENRES.find((g) => g.id === demande)?.id ?? 'besoin');
  const liste = $derived(entrees().filter((e) => e.genre === genre));
  const tete = $derived(liste[0] ?? null);
  const nom = $derived(GENRES.find((g) => g.id === genre)!.nom);
  const qui = (id: string | null) => personne(id)?.prenom ?? '';
  const choisir = (g: Genre) => { genre = g; routeur.definir('genre', g); };
  const VIDES: Record<Genre, string> = {
    besoin: 'Écoute, puis écris ce que tu entends : un besoin que tu peux porter.',
    idee: 'Une idée de geste ? Garde-la ici.',
    merci: 'Ce qui t’a été rendu, et ce pour quoi tu rends grâce.'
  };
</script>

<Coque titre="Ce que tu entends" surtitre="Cahier" onglets={onglets('cahier')} action={{ label: 'Écrire', onclick: () => routeur.aller(`/donner/ecrire?genre=${genre}`) }}>
  <div class="dn-choix">
    {#each GENRES as g (g.id)}<button type="button" aria-pressed={genre === g.id} onclick={() => choisir(g.id)}>{g.pluriel}</button>{/each}
  </div>

  {#if !tete}
    <p class="dn-vide">{VIDES[genre]}</p>
  {:else}
    <div class="paquet">
      {#if liste.length > 2}<span class="dessous un" aria-hidden="true"></span>{/if}
      {#if liste.length > 1}<span class="dessous deux" aria-hidden="true"></span>{/if}
      <article>
        <p class="etiquette">{nom} · {dateLongue(tete.jour)}</p>
        <a class="texte" href={`/donner/ecrire?id=${tete.id}`}>«&nbsp;{tete.texte}&nbsp;»</a>
        <div class="bas">
          <strong>{qui(tete.pour)}</strong>
          <a class="geste" href={`/donner/noter?prevu=1&note=${tete.id}`}>En faire un geste</a>
        </div>
      </article>
    </div>
    <div class="dn-pile">
      {#each liste.slice(1) as e (e.id)}
        <a class="dn-carte dn-ligne" href={`/donner/ecrire?id=${e.id}`}>
          <span class="dn-corps"><span class="serif-titre ligne">{e.texte}</span>{#if e.pour}<span class="dn-sous">{qui(e.pour)}</span>{/if}</span>
          <span class="date">{dateCourte(e.jour)}</span>
        </a>
      {/each}
    </div>
  {/if}
</Coque>

<style>
  .paquet { position: relative; margin: 22px 0 16px; padding: 14px 4px 0; }
  .dessous { position: absolute; left: 18px; right: 18px; top: 6px; bottom: 12px; border-radius: 18px; background: var(--carte-papier); border: 1px solid var(--trait); }
  .un { transform: rotate(-4deg); }
  .deux { transform: rotate(3deg); background: var(--cadre); }
  article { position: relative; min-height: 270px; box-sizing: border-box; padding: 26px 26px 20px; border-radius: 18px; background: var(--encre); color: var(--papier); display: flex; flex-direction: column; }
  .etiquette { margin: 0; font-size: 12px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.65; }
  .texte { margin: 20px 0; color: inherit; text-decoration: none; font-family: var(--serif); font-size: 30px; line-height: 1.18; overflow-wrap: anywhere; }
  .bas { margin-top: auto; display: flex; justify-content: space-between; align-items: center; gap: 12px; border-top: 1px solid var(--gris); padding-top: 14px; font-size: 14px; }
  .geste { display: flex; align-items: center; min-height: 44px; margin-left: auto; padding: 0 16px; border-radius: 22px; background: var(--papier); color: var(--encre); font-weight: 600; text-decoration: none; white-space: nowrap; }
  .ligne { display: block; font-size: 18px; }
  .date { font-size: 12px; color: var(--gris); white-space: nowrap; }
</style>
