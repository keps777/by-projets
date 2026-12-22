<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import Dessin from '../composants/Dessin.svelte';
  import Verset from '../composants/Verset.svelte';
  import VoletEquipier from '../composants/VoletEquipier.svelte';
  import VoletBinome from '../composants/VoletBinome.svelte';
  import Introuvable from './Introuvable.svelte';
  import { equipe } from '../logique.ts';
  import { MOI, VERSETS } from '../modele.ts';
  import { action, membres } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const a = $derived(action(id));
  const gens = $derived(a ? equipe(a, membres()) : []);
  let equipier = $state<string | null>(null); // '' : ajouter ; identifiant : corriger
  let binome = $state<string | null>(null);

  const hauteur = $derived(gens.length > 1 ? 390 : 250);
  const place = (i: number) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / gens.length;
    const r = gens.length > 1 ? 142 : 0;
    return { x: 196 + r * Math.cos(angle), y: (gens.length > 1 ? 180 : 190) + r * Math.sin(angle) };
  };
  const icone = (role: string) => (/respons/i.test(role) ? 'drapeau' : /pri/i.test(role) ? 'flamme' : /trajet|transport/i.test(role) ? 'bus' : /bois|thé|café|accueil/i.test(role) ? 'tasse' : /carte|invit|tract/i.test(role) ? 'carte' : /matériel/i.test(role) ? 'sac' : 'coche');
  const noms = $derived(new Map(gens.map((g) => [g.id, g.prenom])));
</script>

{#if !a}<Introuvable />
{:else}
  <Coque titre="Qui fait quoi" surtitre={a.nom} retour="/actions/action/{id}" onglets={onglets('projets')} action={{ label: 'Ajouter un équipier', onclick: () => (equipier = '') }}>
    <div class="ronde" style="aspect-ratio: 392 / {hauteur}">
      {#if gens.length > 1}
        <svg viewBox="0 0 392 {hauteur}" aria-hidden="true">
          <circle cx="196" cy="180" r="142" class="pointille" />
          <circle cx="196" cy="180" r="100" class="fin" />
          {#each gens as g, i (g.id)}<path d="M196 180L{place(i).x} {place(i).y}" class="fin" />{/each}
        </svg>
        <p class="centre"><b>{gens.length}</b><small>en équipe</small></p>
      {/if}
      {#each gens as g, i (g.id)}
        {@const p = place(i)}
        <button type="button" class="membre" style="left: {(p.x / 392) * 100}%; top: {(p.y / hauteur) * 100}%" onclick={() => (equipier = g.id)}>
          <span class="rondelle">{g.prenom.charAt(0).toUpperCase()}{#if g.id === MOI}<i></i>{/if}<span class="role"><Dessin nom={icone(g.role)} taille={16} /></span></span>
          <b>{g.prenom}</b><small>{g.role || 'Rôle à choisir'}</small>
        </button>
      {/each}
    </div>

    <div class="pile">
      <p class="rubrique">Deux à deux</p>
      <div class="binomes">
        {#each a.binomes as b, i (b.id)}
          <button type="button" class="carte-bloc binome" onclick={() => (binome = b.id)}>
            <span class="pastilles">{#each [0, 1] as k (k)}{@const m = b.membres[k]}<span class="pastille" class:moi={m === MOI}>{m ? (noms.get(m) ?? '?').charAt(0).toUpperCase() : '+'}</span>{/each}</span>
            <b>{b.lieu || `Binôme ${i + 1}`}</b>
          </button>
        {/each}
        <button type="button" class="carte-bloc binome" onclick={() => (binome = '')}><span class="pastille">+</span><b>Binôme</b></button>
      </div>
      <Verset verset={VERSETS.deux} />
    </div>
  </Coque>
  <VoletEquipier {a} qui={equipier} onfermer={() => (equipier = null)} />
  <VoletBinome {a} qui={binome} onfermer={() => (binome = null)} />
{/if}

<style>
  .ronde { position: relative; width: 100%; margin-bottom: 8px; }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .pointille { fill: none; stroke: var(--gris); stroke-width: 1.5; stroke-dasharray: 2 8; }
  .fin { fill: none; stroke: var(--trait); stroke-width: 1; }
  .centre { position: absolute; left: 50%; top: 46.15%; transform: translate(-50%, -50%); width: 132px; height: 132px; border-radius: 66px; background: var(--encre); color: var(--papier); margin: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .centre b { font-family: var(--serif); font-weight: 500; font-size: 52px; line-height: 1; }
  .centre small { font-size: 13px; }
  .membre { position: absolute; transform: translate(-50%, -32px); width: 96px; display: flex; flex-direction: column; align-items: center; background: none; border: 0; padding: 0; color: var(--encre); }
  .rondelle { position: relative; box-sizing: border-box; width: 64px; height: 64px; border-radius: 32px; border: 2px solid var(--encre); background: var(--cadre); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 27px; margin-bottom: 6px; }
  .rondelle i { position: absolute; top: -2px; right: -2px; width: 14px; height: 14px; border-radius: 7px; background: var(--rouge); }
  .role { position: absolute; right: -8px; bottom: -4px; width: 30px; height: 30px; border-radius: 15px; background: var(--encre); color: var(--papier); display: flex; align-items: center; justify-content: center; }
  .membre b { font-size: 14px; max-width: 100%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .membre small { font-size: 12px; color: var(--gris); max-width: 100%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .binomes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .binome { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 8px; text-align: center; }
  .binome b { font-size: 13px; overflow-wrap: anywhere; }
</style>
