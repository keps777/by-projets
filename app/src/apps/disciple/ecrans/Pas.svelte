<script lang="ts">
  // Son prochain pas : une action, sur quelques jours ; et mes pas à moi (spec §32).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ajouterJours, jourSemaine } from '@core/dates.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Trait from '../composants/Trait.svelte';
  import type { Donnees } from '../modele.ts';
  import { point } from '../graphes.ts';
  import { garderEngagement, nouveau } from '../depot.svelte.ts';

  let { donnees, auj, id }: { donnees: Donnees; auj: string; id: string } = $props();

  const d = $derived(donnees.disciples.find((x) => x.id === id));
  let action = $state(''), detail = $state(''), rythme = $state('chaque matin'), duree = $state(7);
  let prier = $state(false), heure = $state('07:00'), ecrire = $state(false);
  let jourMot = $state('');
  $effect(() => { if (!jourMot) jourMot = ajouterJours(auj, 3); });

  const NOMS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const semaine = $derived(Array.from({ length: 7 }, (_, i) => NOMS[jourSemaine(ajouterJours(auj, i))]));
  // Le texte du centre rapetisse quand il est long.
  const taille = (t: string) => (t.length <= 7 ? 44 : t.length <= 12 ? 32 : 22);
  const coupe = (t: string) => (t.length > 20 ? `${t.slice(0, 19)}…` : t);

  function garder(e?: SubmitEvent): void {
    e?.preventDefault();
    if (!d || !action.trim()) return;
    garderEngagement({
      id: nouveau(), disciple: d.id, action: action.trim(), detail: detail.trim(), rythme: rythme.trim(), debut: auj, duree, tenus: [],
      priere: prier ? heure : '', mot: ecrire ? jourMot : '', motFait: false
    });
    dire(`Pas gardé pour ${d.prenom}`);
    routeur.aller('/disciple/engagements', true);
  }
</script>

{#if !d}
  <Coque titre="Introuvable" retour="/disciple"><p class="discret">Ce disciple n’existe plus.</p></Coque>
{:else}
  <Coque titre="Son prochain pas" surtitre={`S’engager · avec ${d.prenom}`} retour={`/disciple/d/${id}`}
    action={{ label: 'Garder ce pas', onclick: () => garder(), desactive: !action.trim() }}>
    <form class="fd" onsubmit={garder}>
      <svg viewBox="0 0 392 390" role="img" aria-label={`${action || 'Le pas'}, ${duree} jours à partir d’aujourd’hui`}>
        <circle cx="196" cy="196" r="156" fill="none" stroke="var(--trait)" stroke-width="2" />
        <circle cx="196" cy="196" r="108" fill="var(--cadre)" stroke="var(--moyen)" stroke-width="1.5" />
        {#each semaine as nom, i (i)}
          {@const [x, y] = point(196, 196, 156, (i * 360) / 7)}
          <circle cx={x} cy={y} r={i === 0 ? 32 : 30} fill={i === 0 ? 'var(--papier)' : 'var(--carte-papier)'} stroke={i === 0 ? 'var(--encre)' : 'var(--trait)'} stroke-width={i === 0 ? 2.5 : 1.5} />
          <text {x} y={y + 5} text-anchor="middle" font-size="15" font-weight="600" fill={i === 0 ? 'var(--encre)' : 'var(--gris)'}>{nom}</text>
          {#if i === 0}<circle cx={x + 23} cy={y - 23} r="8" fill="var(--rouge)" stroke="var(--papier)" stroke-width="3" />{/if}
        {/each}
        <text class="t" x="196" y={detail ? 182 : 200} text-anchor="middle" font-size={taille(action || 'Son pas')} fill={action ? 'var(--encre)' : 'var(--gris)'}>{coupe(action || 'Son pas')}</text>
        {#if detail}<text class="t" x="196" y="226" text-anchor="middle" font-size={Math.min(34, taille(detail))} fill="var(--encre)">{coupe(detail)}</text>{/if}
        <text x="196" y="258" text-anchor="middle" font-size="14" fill="var(--gris)">{coupe(rythme)}</text>
      </svg>

      <div class="durees" role="group" aria-label="Durée">
        {#each [3, 7, 14] as n (n)}<button type="button" class="puce" aria-pressed={duree === n} onclick={() => (duree = n)}>{n} jours</button>{/each}
      </div>

      <div class="forme">
        <label>Son pas, choisi avec {d.prenom}<input class="champ" bind:value={action} placeholder="Une action" autocomplete="off" /></label>
        <div class="deux">
          <label>Combien<input class="champ" bind:value={detail} autocomplete="off" /></label>
          <label>Quand<input class="champ" bind:value={rythme} autocomplete="off" /></label>
        </div>
      </div>

      <ul>
        <li class="carte">
          <label class="rang-carte mien">
            <span class="pastille" aria-hidden="true"><Trait nom="coeur" /></span>
            <span class="corps"><span class="nom">Prier pour {d.prenom}</span><span class="sous">Mon pas à moi</span></span>
            <input type="checkbox" bind:checked={prier} />
          </label>
          {#if prier}<input type="time" class="champ" bind:value={heure} aria-label="Heure de prière" />{/if}
        </li>
        <li class="carte">
          <label class="rang-carte mien">
            <span class="pastille" aria-hidden="true"><Trait nom="plume" /></span>
            <span class="corps"><span class="nom">Lui écrire un mot</span><span class="sous">Affiché ce jour-là sur Aujourd’hui</span></span>
            <input type="checkbox" bind:checked={ecrire} />
          </label>
          {#if ecrire}<input type="date" class="champ" bind:value={jourMot} aria-label="Jour du mot" />{/if}
        </li>
      </ul>
    </form>
  </Coque>
{/if}

<style>
  .durees { display: flex; justify-content: center; gap: 8px; }
  .durees .puce { min-height: 40px; border-radius: 20px; }
  .mien { min-height: 48px; }
  input[type='checkbox'] { width: 24px; height: 24px; accent-color: var(--encre); flex: none; }
  .carte .champ { margin-top: 10px; }
</style>
