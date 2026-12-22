<script lang="ts">
  // « Il a répondu » : la chaîne des jours, et revenir remercier.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import Chaine from '../composants/Chaine.svelte';
  import Verset from '../composants/Verset.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { VERSETS } from '../contenu.ts';
  import { ajouterLigne, ecrireSujet, lignesDu, sujets } from '../magasin.svelte.ts';
  import { exauces, joursJusqua, pluriel } from '../logique.ts';
  import { jourCourt } from '../etat.svelte.ts';

  let { id }: { id: string } = $props();
  const repondus = $derived(exauces(sujets()));
  const s = $derived(repondus.find((x) => x.id === id));
  const cle = $derived(`exauce.${id}`);
  const remercie = $derived(!!s && lignesDu(aujourdhui()).some((l) => l.cle === cle));
  let corrige = $state(false);
  let quand = $state(''), comment = $state('');

  function remercier() {
    if (!s) return;
    ajouterLigne(`Tu as répondu : ${s.texte}`, cle, aujourdhui());
    dire('Ajouté à ton psaume.');
  }
  function ouvrir() { quand = s?.exauce ?? ''; comment = s?.reponse ?? ''; corrige = true; }
  function garder() {
    if (!s || !quand || quand > aujourdhui() || quand < s.cree) return;
    ecrireSujet({ ...s, exauce: quand, reponse: comment.trim() || undefined });
    corrige = false;
  }
  function attendre() {
    if (!s) return;
    ecrireSujet({ ...s, exauce: undefined, reponse: undefined });
    corrige = false;
    routeur.aller(`/priere/sujets/${s.id}`, true);
  }
</script>

<Coque titre="Il a répondu." retour="/priere/sujets" action={s ? { label: remercie ? '✓ Dans ton ciel' : 'Revenir remercier', onclick: remercier, desactive: remercie } : null}>
  {#if s}
    {@const n = joursJusqua(s.cree, s.exauce!)}
    <Chaine jours={n} />
    <p class="jours serif">{pluriel(n, 'jour')}.</p>
    <p class="texte serif">{s.texte}</p>
    {#if s.reponse}<p class="comment serif">{s.reponse}</p>{/if}
    <p class="petit centre">{jourCourt(s.cree)} → {jourCourt(s.exauce!)}</p>
    <div class="verset"><Verset verset={VERSETS.entend} taille={19} /></div>
    <button type="button" class="lien gris corriger" onclick={ouvrir}>Corriger</button>
    {#if repondus.length > 1}
      <div class="pastilles pousse">
        {#each repondus as r (r.id)}<button type="button" aria-label={r.texte} aria-current={r.id === id} onclick={() => routeur.aller(`/priere/exauce/${r.id}`, true)}><i></i></button>{/each}
      </div>
    {/if}
  {:else}
    <p class="texte serif">Ce sujet attend encore sa réponse, ou n’existe plus.</p>
    <a class="lien centre" href="/priere/sujets">Voir mes sujets</a>
  {/if}

  <Volet ouvert={corrige} onfermer={() => (corrige = false)} label="Corriger la réponse">
    <label class="petit">Répondu le<input class="champ" type="date" min={s?.cree} max={aujourdhui()} bind:value={quand} /></label>
    <label class="petit">Comment ? (facultatif)<textarea class="champ" rows="3" bind:value={comment}></textarea></label>
    <button type="button" class="noir" onclick={garder}>Enregistrer</button>
    <button type="button" class="lien gris" onclick={attendre}>Encore en attente</button>
  </Volet>
</Coque>

<style>
  .jours { margin: 14px 0 0; text-align: center; font-size: 50px; line-height: 1; }
  .texte { margin: 10px 0 0; text-align: center; font-size: 23px; line-height: 1.25; overflow-wrap: anywhere; }
  .comment { margin: 8px 0 0; text-align: center; font-style: italic; font-size: 18px; color: var(--gris); white-space: pre-wrap; overflow-wrap: anywhere; }
  p.petit { margin: 6px 0 0; }
  .verset { margin-top: 22px; }
  .corriger { align-self: center; flex: none; }
  .pastilles { display: flex; flex-wrap: wrap; justify-content: center; }
  .pastilles button { min-width: 22px; height: 32px; background: none; border: 0; padding: 0 4px; display: flex; align-items: center; justify-content: center; }
  i { display: block; width: 8px; height: 8px; border-radius: 4px; background: var(--trait); }
  [aria-current='true'] i { width: 26px; background: var(--encre); }
  label .champ { display: block; margin-top: 4px; }
</style>
