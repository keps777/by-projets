<script lang="ts">
  // Ce qu'on a sous les yeux pendant qu'on prie dans un onglet du chrono.
  import Points from './Points.svelte';
  import Verset from './Verset.svelte';
  import FeuilleBulletin from './FeuilleBulletin.svelte';
  import DeuxCahiers from './DeuxCahiers.svelte';
  import SupprimerTheme from './SupprimerTheme.svelte';
  import { NOMS_DE_DIEU, VERSETS } from '../contenu.ts';
  import { ajouterSujet, bulletins, ecrirePersonne, ecrireSujet, jourPriere, lignesDu, personnes, sujets, themes } from '../magasin.svelte.ts';
  import { themeDe } from '../themes.ts';
  import { changerLibre, cocherPendant, direMerci, retirerMerci } from '../chrono.svelte.ts';
  import { faitsDu } from '../bulletins.ts';
  import { bulletinDe } from '../libre.ts';
  import { attendu, basculerPorte, file } from '../logique.ts';
  import { ui } from '../etat.svelte.ts';

  const l = $derived(ui.libre!);
  const jour = $derived(jourPriere());
  const bulletin = $derived(bulletins().find((b) => b.id === bulletinDe(l.actif)));
  const theme = $derived(themes().find((t) => t.cle === l.actif));
  const ranges = $derived(theme ? bulletins().filter((b) => themeDe(b, themes()) === theme.cle) : []);
  const vus = $derived(bulletin ? [bulletin] : ranges);
  let feuille = $state(false);
  const demandes = $derived(file(sujets(), personnes()).filter((p) => attendu(p, jour) || l.portes.includes(p.id)).sort((a, b) => a.id.localeCompare(b.id)));
  const mercis = $derived(lignesDu(jour).filter((x) => l.mercis.includes(x.cle)));
  let nom = $state(0), merci = $state(''), autre = $state('');

  function prie(id: string) {
    const s = sujets().find((x) => x.id === id), p = personnes().find((x) => x.id === id);
    if (s) ecrireSujet(basculerPorte(s, jour)); else if (p) ecrirePersonne(basculerPorte(p, jour)); else return;
    changerLibre({ portes: l.portes.includes(id) ? l.portes.filter((x) => x !== id) : [...l.portes, id] });
  }
</script>

{#if l.actif === 'louange'}
  <div class="puces" role="group" aria-label="Son nom">
    {#each NOMS_DE_DIEU as x, i (x.nom)}<button type="button" class="puce sf" aria-pressed={i === nom} onclick={() => (nom = i)}>{x.nom}</button>{/each}
  </div>
  <div class="bloc"><Verset verset={NOMS_DE_DIEU[nom].verset} /></div>
{:else if l.actif === 'repentance'}
  <p class="grand sf">Dis-Lui.</p>
  <div class="bloc"><Verset verset={VERSETS.pardon} /></div>
  <p class="note">Rien de ce que tu confesses n’est écrit.</p>
{:else if l.actif === 'merci'}
  <form onsubmit={(e) => { e.preventDefault(); direMerci(merci); merci = ''; }}>
    <input class="ligne-ecrite" aria-label="Merci pour" placeholder="Merci pour…" enterkeyhint="done" bind:value={merci} />
  </form>
  {#each mercis as x (x.cle)}<div class="merci"><span class="sf">{x.texte}</span><button type="button" class="rond" aria-label="Retirer {x.texte}" onclick={() => retirerMerci(x.cle)}>×</button></div>{/each}
{:else if l.actif === 'demandes'}
  {#if demandes.length}
    <Points points={demandes.map((p) => ({ id: p.id, texte: p.texte || p.qui, qui: p.texte ? p.qui : '', fait: p.porte.includes(jour) }))} basculer={prie} />
  {:else}<p class="note">Aucun sujet n’attend. Ajoute ce que tu portes.</p>{/if}
  <form onsubmit={(e) => { e.preventDefault(); ajouterSujet(autre); autre = ''; }}>
    <input class="ligne-ecrite" aria-label="Un autre sujet" placeholder="Un autre sujet…" enterkeyhint="done" bind:value={autre} />
  </form>
{:else if l.actif === 'attente'}
  <div class="bloc"><Verset verset={VERSETS.attente} /></div>
  <input class="ligne-ecrite" aria-label="J’entends" placeholder="J’entends…" enterkeyhint="done" value={l.entendu} oninput={(e) => changerLibre({ entendu: e.currentTarget.value })} />
{/if}

{#each vus as b (b.id)}
  {@const faits = faitsDu(b, jour)}
  <div class="tete"><h2>{b.titre}</h2><b role="status">{faits.length}/{b.sujets.length}</b></div>
  <Points points={b.sujets.map((x) => ({ ...x, fait: faits.includes(x.id) }))} basculer={(id) => cocherPendant(b.id, id)} />
{/each}

{#if l.actif === 'merci'}<DeuxCahiers />{/if}

{#if theme}
  <button type="button" class="second ajout" onclick={() => (feuille = true)}>+ Bulletin dans « {theme.nom} »</button>
  {#key theme.cle}<div class="fin"><SupprimerTheme cle={theme.cle} nom={theme.nom} /></div>{/key}
  <FeuilleBulletin id={feuille ? 'nouveau' : null} theme={theme.cle} fermer={() => (feuille = false)} />
{:else if !bulletin}
  <p class="note">Touche un onglet : il se remplit tant que tu pries dedans.</p>
{/if}

<style>
  .ajout { margin-top: 16px; min-height: 46px !important; flex: none; }
  .fin { display: flex; justify-content: center; flex: none; }
  .tete { margin-top: 16px; flex: none; display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
  h2 { margin: 0; font-size: 23px; min-width: 0; overflow-wrap: anywhere; }
  .tete b { font-family: var(--serif); font-weight: 500; font-size: 30px; font-variant-numeric: tabular-nums; }
  .puces { justify-content: center; flex: none; }
  .puces .puce { min-height: 40px; font-size: 16px; }
  .bloc { margin-top: 16px; flex: none; }
  .grand { margin: 4px 0 0; text-align: center; font-size: 44px; }
  .note { margin: 14px 0; text-align: center; font-size: 14px; color: var(--gris); }
  form { flex: none; }
  .merci { display: flex; align-items: center; gap: 10px; border-bottom: 1px solid var(--trait); padding: 6px 0; flex: none; }
  .merci span { flex: 1; min-width: 0; font-size: 19px; overflow-wrap: anywhere; }
</style>
