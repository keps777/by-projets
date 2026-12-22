<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Dessin from '../composants/Dessin.svelte';
  import VoletCampagne from '../composants/VoletCampagne.svelte';
  import Jours from '../composants/Jours.svelte';
  import { classer, jourCourt, joursDeCampagne, resume, type Resume } from '../logique.ts';
  import { GENRES } from '../modele.ts';
  import { actions, campagnes } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  let nouvelle = $state(false);
  const liste = $derived(classer(campagnes().map((c) => resume(c, actions(), aujourdhui()))));
  const tete = $derived(liste[0] ?? null);
  const dates = (r: Resume) => (r.c.debut && r.c.fin ? `${jourCourt(r.c.debut)} au ${jourCourt(r.c.fin)}` : r.c.debut ? `Depuis le ${jourCourt(r.c.debut)}` : '');
  const genre = (r: Resume) => GENRES[(r.prochaine ?? r.actions.at(-1))?.genre ?? 'sortie'];
  const datee = $derived(liste.find((r) => joursDeCampagne(r)) ?? null);
  const combien = (r: Resume) => `${r.actions.length} action${r.actions.length > 1 ? 's' : ''}`;
</script>

<Coque titre="Tes campagnes" surtitre="Projets" action={{ label: 'Nouvelle campagne', onclick: () => (nouvelle = true) }} onglets={onglets('projets')}>
  {#if !tete}
    <div class="eventail vide" aria-hidden="true"><span class="cote gauche"></span><span class="cote droite"></span><span class="milieu"><Dessin nom="voix" taille={60} trait={1.2} /></span></div>
    <p class="discret centre">Une campagne rassemble plusieurs actions : un temps de l’année, un quartier, un campus.</p>
  {:else}
    <div class="eventail">
      {#each [liste[1], liste[2]] as r, i (i)}
        {#if r}
          <a class="cote" class:gauche={i === 0} class:droite={i === 1} href="/actions/campagne/{r.c.id}">
            <b>{r.c.nom}</b><small>{r.etat}</small><Dessin nom={r.etat === 'Terminée' ? 'medaille' : genre(r).icone} taille={40} trait={1.4} />
          </a>
        {/if}
      {/each}
      <a class="milieu" href="/actions/campagne/{tete.c.id}">
        <span class="etat">{#if tete.etat !== 'Terminée'}<i></i>{/if}{tete.etat}</span>
        <span class="nom">{tete.c.nom}</span>
        <span class="dessin"><Dessin nom={genre(tete).icone} taille={96} trait={1} /></span>
        <span class="pied"><span>{tete.prochaine ? jourCourt(tete.prochaine.jour) : dates(tete)}</span><span>{tete.faites} sur {tete.actions.length}</span></span>
        <span class="jauge"><span style="width: {tete.actions.length ? (tete.faites / tete.actions.length) * 100 : 0}%"></span></span>
      </a>
    </div>
    <div class="pile">
      {#if datee}
        <a class="carte-bloc" href="/actions/campagne/{datee.c.id}">
          <span class="entete"><b>{datee.c.nom}</b><span class="petit">{dates(datee)} · {combien(datee)}</span></span>
          <Jours r={datee} />
        </a>
      {/if}
      {#each liste.filter((r) => r !== datee) as r (r.c.id)}
        <a class="carte-bloc rangee" href="/actions/campagne/{r.c.id}">
          <span class="pastille">{r.c.nom.charAt(0).toUpperCase()}</span>
          <span class="grandit"><span class="titre-rang" style="display:block">{r.c.nom}</span><span class="petit">{dates(r) || r.etat}</span></span>
          <b class="compte">{combien(r)}</b>
        </a>
      {/each}
    </div>
  {/if}
</Coque>
<VoletCampagne ouvert={nouvelle} onfermer={() => (nouvelle = false)} />

<style>
  .eventail { position: relative; height: 390px; margin-bottom: 18px; }
  .milieu { position: absolute; z-index: 2; left: 50%; top: 0; transform: translateX(-50%); width: 232px; height: 372px; box-sizing: border-box; border-radius: 20px; background: var(--encre); color: var(--papier); padding: 20px 18px; display: flex; flex-direction: column; text-decoration: none; }
  .cote { position: absolute; top: 40px; width: 144px; height: 290px; box-sizing: border-box; border-radius: 20px; border: 1px solid var(--trait); background: var(--carte-papier); color: var(--encre); padding: 18px 14px; display: flex; flex-direction: column; gap: 4px; text-decoration: none; }
  .cote b { font-family: var(--serif); font-weight: 500; font-size: 22px; line-height: 1.1; max-height: 50px; overflow: hidden; overflow-wrap: anywhere; }
  .cote small { font-size: 12px; color: var(--gris); margin-bottom: 18px; }
  .gauche { left: -8px; transform: rotate(-8deg); }
  .droite { right: -8px; transform: rotate(8deg); align-items: flex-end; text-align: right; }
  .vide .milieu { align-items: center; justify-content: center; }
  .etat { display: flex; align-items: center; gap: 8px; font-size: 11px; font-weight: 600; letter-spacing: 0.09em; text-transform: uppercase; }
  .etat i { width: 9px; height: 9px; border-radius: 5px; background: var(--rouge); }
  .nom { font-family: var(--serif); font-size: 34px; line-height: 1.1; margin-top: 12px; max-height: 114px; overflow: hidden; overflow-wrap: anywhere; }
  .dessin { flex: 1; display: flex; align-items: center; justify-content: center; }
  .pied { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; margin-bottom: 8px; }
  .jauge { display: block; height: 6px; border-radius: 3px; background: color-mix(in srgb, var(--papier) 18%, var(--encre)); overflow: hidden; }
  .jauge span { display: block; height: 100%; background: var(--papier); }
  .entete { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 12px; }
  .entete b { font-family: var(--serif); font-weight: 500; font-size: 22px; overflow-wrap: anywhere; }
  .compte { flex: none; font-size: 14px; }
  .centre { text-align: center; margin: 0 16px; }
</style>
