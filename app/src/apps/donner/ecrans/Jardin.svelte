<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import CarteGeste from '../composants/CarteGeste.svelte';
  import Picto from '../composants/Picto.svelte';
  import Plante from '../composants/Plante.svelte';
  import { nomMois } from '../dates.ts';
  import { gestes } from '../depot.ts';
  import { annees, bilan, jardin } from '../logique.ts';
  import { montantVu } from '../montant.ts';
  import { TYPES, type Geste } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const tous = $derived(gestes());
  let annee = $state(aujourdhui().slice(0, 4));
  let choisi = $state(Number(aujourdhui().slice(5, 7)) - 1);
  let voir = $state(false);

  const mois = $derived(jardin(tous, annee));
  const total = $derived(bilan(mois));
  const liste = $derived(annees(tous, auj));
  const courant = $derived(annee === auj.slice(0, 4) ? Number(auj.slice(5, 7)) - 1 : -1);
  const majuscule = (s: string) => s[0].toLocaleUpperCase('fr-CA') + s.slice(1);
  const PLACES = [63, 45, 81, 27, 99, 14, 112];
  const plants = (g: Geste[]) => g.slice(0, PLACES.length).map((x, i) => ({ g: x, x: PLACES[i] })).sort((a, b) => a.x - b.x);
  const combien = (n: number) => `${n} geste${n > 1 ? 's' : ''}`;
</script>

<Coque titre="Ton jardin" surtitre={annee} onglets={onglets('parcours')} action={{ label: 'Rendre grâce', onclick: () => routeur.aller('/donner/ecrire?genre=merci') }}>
  {#if liste.length > 1}
    <div class="dn-choix annees">{#each liste as a (a)}<button type="button" aria-pressed={a === annee} onclick={() => (annee = a)}>{a}</button>{/each}</div>
  {/if}
  <p class="discret legende" aria-live="polite">{majuscule(nomMois(choisi))} · {combien(mois[choisi].length)}</p>

  <div class="grille">
    {#each mois as g, i (i)}
      <button type="button" class="mois" aria-pressed={choisi === i} aria-label={`${nomMois(i)} : ${combien(g.length)}`} onclick={() => (choisi = i)}>
        <svg viewBox="0 0 126 108" aria-hidden="true">
          <path d="M6 82Q63 74 120 82" class="sol" />
          {#each plants(g) as p (p.g.id)}<Plante type={p.g.quoi} x={p.x} y={79} echelle={1.15} />{/each}
          {#if g.length > PLACES.length}<text x="122" y="14" text-anchor="end">+{g.length - PLACES.length}</text>{/if}
          {#if i === courant}<circle cx="30" cy="99" r="4" class="ici" />{/if}
          <text x="63" y="103" text-anchor="middle" class:courant={i === courant}>{i === courant ? majuscule(nomMois(i)) : nomMois(i)}</text>
        </svg>
      </button>
    {/each}
  </div>

  <ul class="sortes" aria-label="Sortes de plantes">
    {#each TYPES as t (t.id)}
      <li><svg viewBox="-11 -50 22 52" aria-hidden="true"><Plante type={t.id} /></svg>{t.nom.toLocaleLowerCase('fr-CA')}</li>
    {/each}
  </ul>

  <div class="totaux">
    <div><b data-testid="total-gestes">{total.gestes}</b><span>geste{total.gestes > 1 ? 's' : ''}</span></div>
    <div><b>{total.personnes}</b><span>personne{total.personnes > 1 ? 's' : ''}</span></div>
    <button type="button" aria-label="Afficher ou masquer le montant" onclick={() => (voir = !voir)}>
      <b class="somme">{montantVu(total.cents, voir)}</b><span><Picto nom="oeil" taille={14} />{voir ? 'masquer' : 'montant masqué'}</span>
    </button>
  </div>

  {#if !total.gestes}
    <p class="dn-vide">Chaque geste fait plantera quelque chose ici.</p>
  {:else if mois[choisi].length}
    <h2 class="rubrique dn-section">{majuscule(nomMois(choisi))}</h2>
    <div class="dn-pile">{#each mois[choisi] as g (g.id)}<CarteGeste {g} {auj} {voir} />{/each}</div>
  {/if}
</Coque>

<style>
  .annees { margin-bottom: 10px; }
  .legende { margin: -12px 0 8px; }
  .grille { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 3px; }
  .mois { padding: 0; border: 1px solid transparent; border-radius: 14px; background: none; }
  .mois[aria-pressed='true'] { background: var(--carte-papier); border-color: var(--gris); }
  .mois svg { display: block; width: 100%; }
  .sol { fill: none; stroke: var(--gris); stroke-width: 1; }
  text { font-size: 12px; fill: var(--gris); font-family: var(--sans); }
  text.courant { fill: var(--encre); font-weight: 700; }
  .ici { fill: var(--rouge); }
  .sortes { list-style: none; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px; margin: 10px 0 0; padding: 0; font-size: 12px; color: var(--gris); }
  .sortes li { display: flex; align-items: flex-end; gap: 3px; }
  .sortes svg { width: 13px; height: 30px; overflow: visible; }
  .totaux { display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid var(--trait); margin-top: 10px; padding-top: 12px; }
  .totaux b { display: block; font-family: var(--serif); font-weight: 500; font-size: 40px; line-height: 1; color: var(--encre); }
  .totaux span { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--gris); }
  .totaux button { border: 0; background: none; padding: 0; min-width: 128px; display: flex; flex-direction: column; align-items: flex-end; }
  .totaux .somme { font-size: 30px; line-height: 40px; }
</style>
