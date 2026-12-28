<script lang="ts">
  // Cette semaine : le rythme à tenir, coché d'un geste, puis les personnes et le prochain rendez-vous.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { aPrier, aVoir, attendus, dateCourte, dernierePriere, faits, initiale, lundi, nomDuJour, plusJours, rythme, tenue } from '../logique.ts';
  import { resume, titreDe, trier, vagueDans } from '../rendezvous.ts';
  import { basculerPriere, personnes, reglages, rendezVous, semaine, toucher } from '../depot.ts';
  import { BASE, onglets } from '../onglets.ts';
  import { agent as agentEcho, editions as veillesEcho } from '../../agents/depot.ts';
  import { estIdee } from '../../agents/logique.ts';

  const auj = $derived(aujourdhui());
  let recul = $state(0);
  const lun = $derived(plusJours(lundi(auj), -7 * recul));
  const lignes = $derived(rythme(semaine(lun), reglages(), vagueDans(rendezVous().map((r) => r.v), lun)));
  const gens = $derived(personnes());
  const dus = $derived(aVoir(gens, auj).slice(0, 4));
  const prier = $derived(aPrier(gens, auj));
  const prochain = $derived(trier(rendezVous(), auj).avenir[0]);
  // L'agent MentorIA (Agents IA, spec §44) : ses idées de contenu remplissent ce rythme.
  const echo = $derived(agentEcho('wli'));
  const idees = $derived.by(() => {
    const e = veillesEcho('wli')[0];
    return e ? e.points.filter((p, i) => estIdee(p) && !e.publies?.[i]).length : 0;
  });
</script>

<Coque relief titre={recul ? 'Cette semaine-là' : 'Cette semaine'} surtitre="Du {dateCourte(lun)} au {dateCourte(plusJours(lun, 6))}"
  onglets={onglets('semaine')} action={{ label: 'J’ai rencontré quelqu’un', onclick: () => routeur.aller(`${BASE}/nouveau`) }}>
  <div class="epaisse inverse">
    <p class="rubrique">{tenue(lignes) ? 'Rythme tenu' : 'Le rythme'}</p>
    <p class="score"><b data-testid="score">{faits(lignes)} / {attendus(lignes)}</b><span>{faits(lignes) > 1 ? 'gestes faits' : 'geste fait'}</span></p>
  </div>

  {#each lignes as l (l.geste)}
    <div class="epaisse ligne-carte" role="group" aria-label={l.nom}>
      <span class="corps"><strong>{l.nom}</strong><small>{l.aide}</small></span>
      <span class="ronds">
        {#each { length: Math.max(l.cible, l.fait) } as _, i (i)}
          <button type="button" class="rond" aria-pressed={i < l.fait} aria-label="{l.nom} : {i + 1} sur {l.cible}" onclick={() => toucher(lun, l.geste, i)}>{i < l.fait ? '✓' : ''}</button>
        {/each}
      </span>
    </div>
  {/each}

  <p class="semaines">
    <button type="button" class="lien gris" onclick={() => (recul += 1)}>‹ Semaine d’avant</button>
    {#if recul}<button type="button" class="lien" onclick={() => (recul = 0)}>Revenir à aujourd’hui</button>{/if}
  </p>

  {#if !recul}
    {#if echo}
      <a class="epaisse ligne-carte" href="/agents/a/wli">
        <span class="corps"><strong>Idées de contenu · {echo.nom}</strong><small>{idees ? `${idees} idée${idees > 1 ? 's' : ''} à tourner` : 'Le buzz de l’IA et des idées pour tes vidéos'}</small></span>
        <span aria-hidden="true">›</span>
      </a>
    {/if}
    {#if dus.length}
      <h2 class="rubrique wl-etiq">À voir cette semaine</h2>
      {#each dus as p (p.id)}
        <a class="epaisse ligne-carte" href="{BASE}/personne/{p.id}">
          <span class="pastille">{initiale(p.v.prenom)}</span>
          <span class="corps"><strong>{p.v.prenom}</strong><small>{p.v.suite!.texte}</small></span>
          <span class="droite" class:retard={p.v.suite!.jour! < auj}>{nomDuJour(p.v.suite!.jour!, auj)}</span>
        </a>
      {/each}
    {/if}

    {#if prier.length}
      <h2 class="rubrique wl-etiq">Prier pour eux</h2>
      <div class="filets">
        {#each prier as p (p.id)}
          <div class="rang">
            <a class="qui" href="{BASE}/personne/{p.id}"><b>{p.v.prenom}</b><span class="discret">{dernierePriere(p.v, auj)}</span></a>
            <button type="button" class="puce" aria-label="J’ai prié pour {p.v.prenom}" onclick={() => basculerPriere(p.id)}>J’ai prié</button>
          </div>
        {/each}
      </div>
    {:else if !gens.length}
      <p class="wl-vide">Derrière chaque vidéo, il y a un étudiant. Quand tu en rencontres un, garde son prénom et ton prochain pas.</p>
    {/if}

    <h2 class="rubrique wl-etiq">Prochain rendez-vous</h2>
    {#if prochain}
      <a class="epaisse" href="{BASE}/rv/{prochain.id}"><strong>{titreDe(prochain.v)}</strong><br /><span class="discret">{resume(prochain.v, auj)}</span></a>
    {:else}
      <a class="lien" href="{BASE}/rv/nouveau">Prévoir un tournoi, un atelier ou une vague</a>
    {/if}
  {/if}
</Coque>

<style>
  .score { display: flex; align-items: baseline; gap: 10px; margin: 2px 0 0; }
  .score b { font: 500 44px/1.1 var(--serif); }
  .ronds { flex: none; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; max-width: 164px; }
  .rond { width: 48px; height: 48px; border-radius: 24px; border: 1.5px solid var(--gris); background: var(--r-creux); color: var(--papier); font-size: 20px; font-weight: 700; }
  .rond[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); }
  .semaines { display: flex; justify-content: space-between; margin: -4px 0 0; }
  .droite { flex: none; font-size: 14px; font-weight: 600; }
  .retard { color: var(--rouge); }
  .qui { flex: 1; min-width: 0; min-height: 44px; display: flex; flex-direction: column; justify-content: center; color: var(--encre); text-decoration: none; overflow-wrap: anywhere; }
  a.lien { display: inline-block; }
</style>
