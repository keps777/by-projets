<script lang="ts">
  // « Dieu a répondu » : dater, dire comment, revenir remercier.
  import Coque from '../../commun/Coque.svelte';
  import Verset from '../composants/Verset.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ajouterLigne, ecrireSujet, sujets } from '../magasin.svelte.ts';
  import { apres } from '../logique.ts';
  import { ISOLES } from '../contenu/refs.ts';
  import { jourEnLettres } from '../etat.svelte.ts';

  let { id }: { id: string } = $props();
  const s = $derived(sujets().find((x) => x.id === id));

  function remercier() {
    if (!s) return;
    ajouterLigne({ cle: `exauce.${s.id}`, texte: `Tu as répondu : ${s.texte}` }, aujourdhui());
    routeur.aller('/priere/psaume');
  }
  function pasEncore() {
    if (!s) return;
    const { exauce: _, reponse: __, ...reste } = s;
    ecrireSujet(reste);
    routeur.aller('/priere/sujets', true);
  }
</script>

<Coque titre="Dieu a répondu." retour="/priere/sujets" action={s?.exauce ? { label: 'Revenir remercier', onclick: remercier } : null}
  secondaire={s?.exauce ? { label: 'Plus tard', onclick: () => routeur.aller('/priere/jusquici') } : null}>
  {#if s?.exauce}
    <p class="sujet">{s.texte}</p>
    <p class="discret">Exaucé, {apres(s.cree, s.exauce)}.</p>
    <label>Le jour de la réponse ({jourEnLettres(s.exauce).toLowerCase()})
      <input class="champ" type="date" min={s.cree} max={aujourdhui()} value={s.exauce} onchange={(e) => { if (e.currentTarget.value) ecrireSujet({ ...s, exauce: e.currentTarget.value }); }} /></label>
    <label>Comment ? (facultatif)
      <textarea class="champ" rows="3" placeholder="Ce que tu veux te rappeler" value={s.reponse ?? ''} onchange={(e) => ecrireSujet({ ...s, reponse: e.currentTarget.value.trim() })}></textarea></label>
    <div class="verset"><Verset ref={ISOLES.retour} /></div>
    <button type="button" class="lien gris" onclick={pasEncore}>Pas encore exaucé, le remettre en prière</button>
  {:else}
    <p class="discret">Ce sujet n’est pas (ou plus) marqué exaucé.</p>
  {/if}
</Coque>

<style>
  .sujet { margin: 0 0 4px; font-family: var(--serif); font-size: 25px; line-height: 1.3; overflow-wrap: anywhere; }
  .discret { margin: 0 0 20px; }
  label { display: flex; flex-direction: column; gap: 4px; margin-bottom: 14px; font-size: 13px; color: var(--gris); }
  input[type='date'] { min-height: 46px; }
  .verset { margin: 8px 0; }
</style>
