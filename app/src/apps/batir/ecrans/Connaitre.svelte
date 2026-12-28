<script lang="ts">
  // Connaître : une question à la fois, ce que j'ai entendu, ma propre réponse.
  import Coque from '../../commun/Coque.svelte';
  import Signe from '../../commun/Signe.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Note from '../composants/Note.svelte';
  import { nomDe, que, jourEnMots } from '../logique.ts';
  import { QUESTIONS } from '../questions.ts';
  import { annulerPosee, base, effacerReponse, genre, marquerPosee, noterReponse, prenom, reponse, reponses } from '../magasin.ts';
  import { THEMES, type Theme } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  const premiere = (theme: Theme) => {
    const l = QUESTIONS.filter((q) => q.theme === theme);
    return (l.find((q) => !reponse(q.n).posee.length) ?? l[0]).n;
  };
  const demandee = QUESTIONS[Number(routeur.params.get('q')) - 1]?.n;
  let numero = $state(demandee ?? premiere('coeur'));
  let tout = $state(false), sur = $state(false), version = $state(0);

  const auj = $derived(aujourdhui());
  const nom = $derived(nomDe(prenom()));
  const question = $derived(QUESTIONS[numero - 1]);
  const r = $derived(reponse(numero));
  const poseeAuj = $derived(r.posee.includes(auj));
  const dernier = $derived(r.posee.at(-1));
  const notees = $derived(reponses().sort((a, b) => a.n - b.n));

  /** Le champ en cours est gardé avant de changer de carte. */
  const fixer = () => (document.activeElement as HTMLElement | null)?.blur?.();
  function aller(n: number) { fixer(); numero = n; sur = false; }
  function autre(sens = 1) {
    const l = QUESTIONS.filter((q) => q.theme === question.theme);
    aller(l[(l.findIndex((q) => q.n === numero) + sens + l.length) % l.length].n);
  }
  /** La prochaine non posée du même thème, sinon la suivante. */
  function suivante() {
    const l = QUESTIONS.filter((q) => q.theme === question.theme);
    const i = l.findIndex((q) => q.n === numero);
    const q = [...l.slice(i + 1), ...l.slice(0, i)].find((x) => !reponse(x.n).posee.length);
    if (q) aller(q.n); else autre();
  }
  function posee() {
    fixer();
    if (!poseeAuj) { marquerPosee(numero); dire('Question posée : une pierre de plus'); }
    suivante();
  }
  function effacer() {
    if (!sur) { sur = true; return; }
    fixer();
    effacerReponse(numero);
    version++;
    sur = false;
  }

  let depart: number | null = null;
  const debut = (e: PointerEvent) => { depart = e.clientX; };
  function fin(e: PointerEvent) {
    if (depart === null) return;
    const d = e.clientX - depart;
    depart = null;
    if (Math.abs(d) > 50) autre(d < 0 ? 1 : -1);
  }
</script>

<Coque relief surtitre="Connaître" retour={genre() ? base() : null} titre="Une question à la fois" action={{ label: poseeAuj ? 'Question suivante' : 'Question posée', onclick: posee }} onglets={onglets('connaitre')}>
  <div class="clavier" style="--col: 5" role="group" aria-label="Thème">
    {#each THEMES as t (t.id)}
      <button type="button" class="touche" aria-pressed={question.theme === t.id} onclick={() => aller(premiere(t.id))}><Signe nom={t.signe} />{t.nom}</button>
    {/each}
  </div>

  <div class="paquet">
    <span class="dos loin" aria-hidden="true"></span><span class="dos" aria-hidden="true"></span>
    <section class="carte" aria-label="La question" onpointerdown={debut} onpointerup={fin} onpointercancel={() => (depart = null)}>
      <p class="tete"><span>{THEMES.find((t) => t.id === question.theme)!.nom}</span><span>{numero} / {QUESTIONS.length}</span></p>
      <p class="texte" aria-live="polite">{question.texte}</p>
      <p class="pied">Glisse, ou <button type="button" onclick={() => autre()}>Autre question</button></p>
    </section>
  </div>

  {#key `${numero}-${version}`}
    <Note titre="Ce que j’ai entendu" valeur={r.entendu} garder={((n: number) => (entendu: string) => noterReponse(n, { entendu }))(numero)} />
    <Note titre="Ma propre réponse" valeur={r.moi} garder={((n: number) => (moi: string) => noterReponse(n, { moi }))(numero)} />
  {/key}
  <p class="discret vide-ligne">Note seulement ce {que(nom)} serait d’accord que tu gardes.</p>

  {#if dernier}
    <p class="discret vide-ligne">Posée {poseeAuj ? 'aujourd’hui' : `le ${jourEnMots(dernier, auj)}`}.
      {#if poseeAuj}<button type="button" class="lien" onclick={() => annulerPosee(numero)}>Annuler aujourd’hui</button>{/if}</p>
  {/if}
  <div class="liens">
    <button type="button" class="lien" onclick={() => { fixer(); tout = true; }}>Tout ce que j’ai noté</button>
    {#if r.entendu || r.moi || r.posee.length}<button type="button" class="lien gris" onclick={effacer}>{sur ? 'Toucher encore pour effacer' : 'Effacer ce qui est noté'}</button>{/if}
  </div>
</Coque>

<Volet ouvert={tout} onfermer={() => (tout = false)} label="Tout ce que j’ai noté">
  <div class="form">
    <h2>Ce que j’ai noté</h2>
    {#each notees as x (x.n)}
      <button type="button" class="ligne" onclick={() => { aller(x.n); tout = false; }}><strong>{QUESTIONS[x.n - 1]?.texte}</strong><small>{x.entendu || x.moi || 'Posée, rien de noté'}</small></button>
    {:else}
      <p>Rien encore. Pose une première question et écoute.</p>
    {/each}
  </div>
</Volet>

<style>
  .paquet { position: relative; margin: 4px 0 24px; padding-bottom: 24px; }
  .dos { position: absolute; left: 13px; right: 13px; bottom: 12px; height: 80px; border-radius: 26px; background: var(--moyen-1); }
  .dos.loin { left: 26px; right: 26px; bottom: 0; background: var(--moyen-3); }
  .carte { position: relative; min-height: 232px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; gap: 16px; padding: 24px 26px 18px; border-radius: 26px; background: var(--encre); color: var(--papier); touch-action: pan-y; user-select: none; -webkit-user-select: none; }
  .carte p { margin: 0; }
  .tete { display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; opacity: 0.66; }
  .texte { font-family: var(--serif); font-size: 29px; line-height: 1.22; }
  .pied { font-size: 13px; opacity: 0.72; }
  .pied button { min-height: 40px; padding: 0 4px; border: 0; background: none; color: inherit; font-size: 13px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  .clavier .touche { min-height: 66px; }
  .ligne { display: block; width: 100%; padding: 10px 0; border: 0; border-bottom: 1px solid var(--ligne); background: none; color: var(--texte); text-align: left; }
  strong { display: block; font-size: 15px; font-weight: 500; }
  small { display: block; margin-top: 3px; font-size: 13px; color: var(--muted); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
</style>
