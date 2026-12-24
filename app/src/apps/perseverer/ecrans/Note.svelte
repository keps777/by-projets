<script lang="ts">
  // « Après la rencontre » (spec §35) : écrire ou corriger une note du Cahier.
  import { untrack } from 'svelte';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Jour from '../composants/Jour.svelte';
  import Oter from '../composants/Oter.svelte';
  import Verset from '../composants/Verset.svelte';
  import { HEBREUX, type Donnees } from '../modele.ts';
  import { noteDe } from '../calendrier.ts';
  import { long } from '../dates.ts';
  import { garderNote, nouveau, oter } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  let { donnees, auj, id = null }: { donnees: Donnees; auj: string; id?: string | null } = $props();

  // La note de départ : celle demandée, celle déjà écrite pour cette date, ou une neuve.
  const depart = untrack(() => {
    const q = routeur.params;
    const r = donnees.rencontres.find((x) => x.id === q.get('r'));
    const jour = r && /^\d{4}-\d{2}-\d{2}$/.test(q.get('j') ?? '') && q.get('j')! <= auj ? q.get('j')! : auj;
    if (id !== null) return donnees.notes.find((n) => n.id === id) ?? null;
    return (r && noteDe(donnees.notes, r.id, jour)) ?? { id: nouveau(), rencontre: r?.id ?? null, jour, titre: r?.titre ?? '', lieu: r?.lieu ?? '', presents: [], recu: '', donne: '', prier: '' };
  });
  const existe = $derived(donnees.notes.some((n) => n.id === depart?.id));

  let titre = $state(depart?.titre ?? ''), jour = $state(depart?.jour ?? ''), presents = $state<string[]>(depart?.presents ?? []);
  let recu = $state(depart?.recu ?? ''), donne = $state(depart?.donne ?? ''), prier = $state(depart?.prier ?? '');
  const freres = $derived([...donnees.freres].sort((a, b) => a.prenom.localeCompare(b.prenom, 'fr')));
  const basculer = (f: string) => (presents = presents.includes(f) ? presents.filter((x) => x !== f) : [...presents, f]);

  function garder(): void {
    if (!depart) return;
    const date = jour && jour <= auj ? jour : auj;
    garderNote({ id: depart.id, rencontre: depart.rencontre, jour: date, titre: titre.trim() || 'Rencontre', lieu: depart.lieu,
      presents: [...presents], recu: recu.trim(), donne: donne.trim(), prier: prier.trim() });
    dire('Gardé dans le Cahier.');
    routeur.aller('/perseverer/cahier', true);
  }
  function supprimer(): void {
    if (depart) oter('notes', depart.id);
    routeur.aller('/perseverer/cahier', true);
  }
</script>

{#if depart}
  <Coque relief titre="Après la rencontre" retour="/perseverer/cahier" action={{ label: 'Garder', onclick: garder }} onglets={onglets('cahier')}>
    {#if depart.rencontre}
      <div class="epaisse">
        <span class="ligne-carte">
          <Jour jour={depart.jour} ici={depart.jour === auj} />
          <span class="corps"><strong>{depart.titre}</strong><small>{[depart.lieu, presents.length ? `${presents.length} présent${presents.length > 1 ? 's' : ''}` : long(depart.jour, auj)].filter(Boolean).join(' · ')}</small></span>
        </span>
      </div>
    {:else}
      <div class="forme serre">
        <label>Avec qui, quoi<input class="champ" bind:value={titre} maxlength="60" autocomplete="off" placeholder="Rencontre" /></label>
        <label>Date<input class="champ" type="date" bind:value={jour} max={auj} /></label>
      </div>
    {/if}
    <div class="forme">
      <label class="question">Qu’as-tu reçu ?<textarea class="champ" rows="3" bind:value={recu}></textarea></label>
      <label class="question">Qu’as-tu donné ?<textarea class="champ" rows="3" bind:value={donne}></textarea></label>
      <label class="question">Pour qui prier ?<textarea class="champ" rows="2" bind:value={prier}></textarea></label>
      {#if freres.length}
        <fieldset class="question">
          <legend>Qui était là ?</legend>
          <div class="choix">
            {#each freres as f (f.id)}<button type="button" class="puce" aria-pressed={presents.includes(f.id)} onclick={() => basculer(f.id)}>{f.prenom}</button>{/each}
          </div>
        </fieldset>
      {/if}
      {#if existe}<Oter label="Supprimer cette note" onoter={supprimer} />{/if}
    </div>
    <Verset {...HEBREUX} />
  </Coque>
{:else}
  <Coque relief titre="Note introuvable" retour="/perseverer/cahier" onglets={onglets('cahier')}><p class="discret">Cette note n’existe plus.</p></Coque>
{/if}
