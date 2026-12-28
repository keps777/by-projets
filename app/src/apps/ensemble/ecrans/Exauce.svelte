<script lang="ts">
  // Exaucé : le chemin parcouru, la réponse, et la grâce rendue ensemble.
  import { untrack } from 'svelte';
  import Coque from '../../commun/Coque.svelte';
  import Rayons from '../composants/Rayons.svelte';
  import Partage from '../composants/Partage.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ecrireSujet, seances, sujets } from '../magasin.svelte.ts';
  import { exaucement } from '../cahier.ts';
  import { jourBref } from '../projets.ts';
  import { grace } from '../messages.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const s = $derived(sujets().find((x) => x.id === id && x.exauce));
  const chiffres = $derived(s ? exaucement(s, seances()) : null);
  let reponse = $state(''), message = $state<string | null>(null);
  const dite = $derived(s?.reponse ?? '');
  $effect(() => { const r = dite; untrack(() => { reponse = r; }); });

  function rendre() {
    if (!s) return;
    const x = { ...s, reponse: reponse.trim() || undefined };
    message = grace(x);
    ecrireSujet({ ...x, merci: x.merci ?? aujourdhui() });
  }
  function attendre() {
    if (!s) return;
    const x = { ...s, exauce: undefined, reponse: undefined, merci: undefined };
    routeur.aller('/ensemble/porte', true);
    ecrireSujet(x);
  }
</script>

<Coque titre="Exaucé." surtitre={s?.texte ?? ''} retour="/ensemble/parcours"
  action={s ? { label: s.merci ? '✓ Grâce rendue' : 'Rendre grâce ensemble', onclick: rendre } : null} onglets={onglets('parcours')}>
  {#if s && chiffres}
    <Rayons jours={chiffres.jours} />
    <ol aria-label="Le chemin">
      <li><b>{jourBref(s.cree)}</b><span>confié</span></li>
      {#if chiffres.fois}<li><b>{chiffres.fois} fois</b><span>prié à {chiffres.a}</span></li>{/if}
      <li class="oui"><b>{jourBref(s.exauce!)}</b><span>oui</span></li>
    </ol>
    <div class="carte reponse">
      <textarea class="sf" rows="3" aria-label="La réponse" placeholder="Comment a-t-Il répondu ?" bind:value={reponse}
        onchange={() => ecrireSujet({ ...s!, reponse: reponse.trim() || undefined })}></textarea>
    </div>
    <blockquote><p>« L’Éternel a fait pour nous de grandes choses ; nous sommes dans la joie. »</p><cite>Psaume 126:3</cite></blockquote>
    <div class="bas"><Supprimer label="Remettre en attente" encore="Toucher encore : de nouveau en attente" faire={attendre} /></div>
  {:else}
    <p class="discret">Ce sujet n’est pas (ou plus) exaucé.</p>
    <a class="lien" href="/ensemble/porte">Voir ce qu’on porte</a>
  {/if}
  <Partage texte={message} fermer={() => (message = null)} />
</Coque>

<style>
  ol { position: relative; display: flex; justify-content: space-between; list-style: none; margin: 8px 0 16px; padding: 0; flex: none; text-align: center; }
  ol::before { content: ''; position: absolute; left: 14%; right: 14%; top: 6px; height: 2px; background: var(--moyen); }
  li { position: relative; width: 33%; padding-top: 20px; display: flex; flex-direction: column; }
  li::before { content: ''; position: absolute; top: 1px; left: calc(50% - 6px); width: 12px; height: 12px; border-radius: 6px; background: var(--encre); }
  li.oui::before { background: var(--rouge); }
  li b { font-size: 14px; }
  li span { font-size: 12px; color: var(--gris); }
  textarea { width: 100%; border: 0; padding: 0; outline: none; resize: none; background: none; color: var(--encre); text-align: center; font-size: 22px; line-height: 1.35; }
  blockquote { margin: 22px 0 0; flex: none; text-align: center; color: var(--gris); }
  blockquote p { margin: 0 0 4px; font-family: var(--serif); font-size: 16px; line-height: 1.45; }
  cite { font-style: normal; font-size: 12px; }
  .bas { display: flex; justify-content: center; margin-top: 8px; }
</style>
