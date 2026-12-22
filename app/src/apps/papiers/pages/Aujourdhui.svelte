<script lang="ts">
  // Le papier le plus pressant : anneau, pile des trois premiers, un geste.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { jourSemaine, JOURS_LONGS } from '@core/dates.ts';
  import { jourLong, jourProche } from '../dates.ts';
  import { papiers } from '../depot.ts';
  import { anneau } from '../logique.ts';
  import { boutonPreparer, titreAccueil, typeDe } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const liste = $derived(papiers());
  const premier = $derived(liste[0]);
  const cercle = $derived(premier ? anneau(premier, auj) : null);
  /** Les deux suivants, derrière : le plus lointain en premier (dessous). */
  const derriere = $derived(liste.slice(1, 3).reverse());
  const R = 124, TOUR = 2 * Math.PI * R;
  const point = $derived.by(() => {
    const a = (cercle?.part ?? 0) * 2 * Math.PI - Math.PI / 2;
    return { x: 135 + R * Math.cos(a), y: 135 + R * Math.sin(a) };
  });
  const surtitre = $derived(`${JOURS_LONGS[jourSemaine(auj)]} ${jourLong(auj).replace(/ \d{4}$/, '')}`);
</script>

<Coque titre={premier ? titreAccueil(premier) : 'Rien n’expire par surprise.'} {surtitre} onglets={onglets('auj')}
  action={premier
    ? { label: premier.echeance ? boutonPreparer(premier) : 'Voir ce papier', onclick: () => routeur.aller(`/papiers/${premier.echeance ? 'chemin' : 'papier'}/${premier.id}`) }
    : { label: 'Ajouter mon premier papier', onclick: () => routeur.aller('/papiers/ajouter') }}>
  {#if !premier}
    <p class="ecriture">Une fiche par document : quand il expire, où est l’original, comment le renouveler.</p>
    <p class="discret">Passeport, permis, assurance, bail… Aucun numéro ni photo n’est demandé.</p>
  {:else}
    {#if cercle}
      <div class="anneau">
        <svg width="270" height="270" viewBox="0 0 270 270" aria-hidden="true">
          <circle cx="135" cy="135" r={R} fill="none" stroke="var(--trait)" stroke-width="22" />
          <circle cx="135" cy="135" r={R} fill="none" stroke="var(--encre)" stroke-width="22" stroke-dasharray="{cercle.part * TOUR} {TOUR}" transform="rotate(-90 135 135)" />
          <circle cx={point.x} cy={point.y} r="14" fill="var(--rouge)" />
        </svg>
        <div class="centre"><span class="nombre">{cercle.nombre}</span><span class="legende">{cercle.legende}</span></div>
      </div>
    {:else}
      <p class="discret">Aucune échéance à surveiller.</p>
    {/if}
    <div class="pile" style:padding-top="{derriere.length * 54}px">
      {#each derriere as p, i (p.id)}
        <a class="carte dos" style:top="{i * 54}px" style:margin="0 {(derriere.length - i) * 11}px" style:background={i === derriere.length - 1 ? 'var(--cadre)' : 'var(--carte-papier)'} href="/papiers/papier/{p.id}">
          <span class="titre">{p.nom}</span><span>{p.echeance ? jourProche(p.echeance, auj) : 'à vie'}</span>
        </a>
      {/each}
      <a class="carte encre devant" href="/papiers/papier/{premier.id}">
        <span class="nom">{premier.nom}</span>
        <span>{premier.titulaire}</span>
        <span class="bas"><span>{typeDe(premier).famille}</span><strong>{premier.echeance ? jourLong(premier.echeance) : 'Sans échéance'}</strong></span>
      </a>
    </div>
    <div class="liens">
      <a href="/papiers/tous">{liste.length > 1 ? `Tes ${liste.length} papiers` : 'Ton papier'} ›</a>
      <a href="/papiers/ajouter">Ajouter un papier</a>
    </div>
  {/if}
</Coque>

<style>
  .anneau { position: relative; width: 270px; height: 270px; margin: 0 auto 22px; }
  .centre { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
  .nombre { font-family: var(--serif); font-weight: 500; font-size: 64px; line-height: 1; }
  .legende { margin-top: 8px; max-width: 170px; font-size: 14px; color: var(--gris); }
  .pile { position: relative; }
  .dos { position: absolute; left: 0; right: 0; height: 104px; border-color: var(--gris); display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; font-size: 14px; }
  .titre { font-size: 16px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .devant { position: relative; min-height: 156px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; }
  .bas { display: flex; justify-content: space-between; gap: 12px; font-size: 14px; }
  .liens { display: flex; justify-content: center; gap: 28px; margin-top: 10px; }
  .liens a { display: flex; align-items: center; min-height: 44px; font-size: 15px; font-weight: 600; color: var(--encre); text-decoration: none; }
</style>
