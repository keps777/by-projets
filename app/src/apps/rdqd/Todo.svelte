<script lang="ts">
  // La nouvelle RDQD : une liste de haut en bas, une étape ouverte à la fois, chacune avec son temps (spec §21).
  import { tick, untrack } from 'svelte';
  import { routeur } from '../../routeur.svelte.ts';
  import { horloge, aujourdhui } from '../../data/temps.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import Coque from '../commun/Coque.svelte';
  import { preparerSon, sonner } from '../priere/son.ts';
  import { enCours, passeDe } from './etat.svelte.ts';
  import { ajouterPoint, changerPoint, refBloc, type Bloc, type Etape } from './modele.ts';
  import { ETAPES_LISTE, compte, entreeNumerotee, lirePassages, lireReference, pointsNumerotes, restant, type PassageColle } from './liste.ts';
  import { SILENCE_MAX_MS, chrono } from './suite.ts';
  import { jourLong } from './dates.ts';
  import { ajuste } from './ajuste.ts';
  import Surligneur from './Surligneur.svelte';
  import { nouvelId } from '@core/ids.ts';

  const b = $derived(enCours.b);
  const secondes = $derived(b ? Math.max(0, (horloge.maintenant - b.debut) / 1000) : 0);
  const passe = $derived(b ? passeDe(b, Math.max(horloge.maintenant, b.depuis ?? 0)) : []);
  const points = $derived(b ? pointsNumerotes(b.blocs) : []);
  const reste = $derived(b ? restant(b.etape, passe[b.etape]) : 0);
  /** Le passage sur lequel on écrit. */
  const choisi = $derived(b ? (b.blocs.find((x) => x.id === b.saisie.bloc) ?? b.blocs[0]) : undefined);

  // Reprise après une longue absence : le chrono repart de ce qui avait été vécu.
  if (enCours.b && Date.now() - enCours.b.activite > SILENCE_MAX_MS) enCours.changer({});
  $effect(() => { if (!b && routeur.chemin === '/rdqd/rencontre') routeur.aller('/rdqd', true); });
  // « Méditer » depuis l'app Bible arrive avec le passage à ouvrir.
  $effect(() => {
    const v = routeur.params.get('v');
    if (v) untrack(() => { if (enCours.b?.blocs.some((x) => x.id === v)) { enCours.allerEtape(2); choisir(v); } });
  });

  // Un son doux quand le temps de l'étape ouverte est écoulé, une seule fois par passage.
  let sonne = { etape: -1, attend: false };
  $effect(() => {
    if (!b) return;
    if (b.etape !== sonne.etape) sonne = { etape: b.etape, attend: reste > 0 };
    else if (sonne.attend && reste <= 0) { sonne.attend = false; sonner(); }
  });

  async function ouvrir(i: number) {
    preparerSon();
    ajouterColle(true);
    enCours.allerEtape(i as Etape);
    await tick();
    document.getElementById(`etape-${i}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  // ---- lecture
  let sansRef = $state(false), reference = $state('');
  function poser(liste: PassageColle[]) {
    const blocs: Bloc[] = liste.map((p) => ({ id: nouvelId(), l: p.l, nom: p.nom, c: p.c, de: p.de, a: p.a, cite: p.cite, nb: 0, points: [] }));
    const x = enCours.b!;
    const dernier = blocs[blocs.length - 1];
    enCours.changer({ blocs: [...x.blocs, ...blocs], colle: '', lecture: { l: dernier.l, c: dernier.c, v: dernier.de || 1 } });
    sansRef = false; reference = '';
  }
  /**
   * Range le texte collé. `discret` : en changeant d'étape, sans rien réclamer (le texte reste dans son champ).
   * Rend faux s'il reste un texte dont la référence manque.
   */
  function ajouterColle(discret = false): boolean {
    const texte = enCours.b?.colle?.trim();
    if (!texte) return true;
    const lus = lirePassages(texte);
    if (lus.length) { poser(lus); return true; }
    const r = lireReference(reference);
    if (r) { poser([{ ...r, cite: texte.replace(/\s+/g, ' ') }]); return true; }
    if (!discret) { sansRef = true; dire('Écris la référence du passage (ex. Actes 3:6-7)'); }
    return false;
  }
  const retirer = (id: string) => enCours.changer({ blocs: enCours.b!.blocs.filter((x) => x.id !== id) });

  // ---- méditation
  function choisir(id: string) {
    enCours.poserSaisie();
    const x = enCours.b!;
    if (x.saisie.bloc !== id) enCours.changer({ saisie: { bloc: id, texte: '', genre: 'point' } });
  }
  function ecrire(texte: string) {
    if (choisi) enCours.changer({ saisie: { bloc: choisi.id, texte, genre: 'point' } });
  }
  function entree(e: KeyboardEvent) {
    if (e.key !== 'Enter' || e.shiftKey) return;
    e.preventDefault();
    ajouterLePoint();
  }
  function ajouterLePoint() {
    const x = enCours.b!;
    if (!choisi || !x.saisie.texte.trim()) return;
    enCours.changer({ blocs: ajouterPoint(x.blocs, choisi.id, x.saisie.texte, 'point', nouvelId()), saisie: { bloc: choisi.id, texte: '', genre: 'point' } });
  }
  const corriger = (id: string, t: string) => enCours.changer({ blocs: changerPoint(enCours.b!.blocs, id, { t }) });

  // ---- prières : Entrée numérote la ligne suivante
  const prier = (id: string, t: string) => enCours.changer({ prieres: { ...enCours.b!.prieres, [id]: t } });
  async function numeroter(e: KeyboardEvent & { currentTarget: HTMLTextAreaElement }, id: string) {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    const champ = e.currentTarget;
    const suite = entreeNumerotee(champ.value, champ.selectionStart);
    prier(id, suite.texte);
    await tick();
    champ.setSelectionRange(suite.position, suite.position);
  }

  // ---- fin
  let pasOuvert = $state(false);
  async function enregistrer() {
    // Un passage collé sans référence ne se perd pas : on revient le compléter.
    if (!ajouterColle(true)) { await ouvrir(1); sansRef = true; dire('Ajoute la référence du passage collé, ou efface-le'); return; }
    enCours.poserSaisie();
    const x = enCours.b;
    if (!x) return;
    if (Date.now() - x.debut < 60_000 && !x.attente?.trim() && !x.blocs.length) {
      enCours.abandonner(); dire('Moins d’une minute, rien d’écrit : rien n’est enregistré'); routeur.aller('/rdqd', true); return;
    }
    const fin = enCours.terminer();
    if (!fin) return;
    dire(`C’est dans ton cahier : ${Math.max(1, Math.round(fin.rencontre.secondes / 60))} min avec Dieu`);
    routeur.aller(fin.rencontre.note ? `/rdqd/cahier?p=${fin.rencontre.note}` : '/rdqd/cahier', true);
  }

  const action = $derived(!b ? null : b.etape < 4 ? { label: `Fait · ${ETAPES_LISTE[b.etape + 1].court}`, onclick: () => { if (b.etape !== 1 || ajouterColle()) void ouvrir(b.etape + 1); } } : { label: 'Enregistrer dans mon cahier', onclick: enregistrer });
  let confirme = $state(false);
  function abandonner() {
    if (!confirme) { confirme = true; return; }
    enCours.abandonner();
    routeur.aller('/rdqd', true);
  }
  const fait = (i: number) => !!b && i < b.etape;
</script>

<Coque titre="RDQD" surtitre={jourLong(b?.jour ?? aujourdhui())} retour="/rdqd" {action} rubanDefile>
  <span class="rdqd-cote" hidden></span>
  {#if b}
    <p class="total"><span class="chrono">{chrono(secondes)}</span> avec Dieu</p>
    <input class="champ endroit" aria-label="Lieu" placeholder="Lieu (ex. ma chambre)" autocomplete="off" value={b.endroit ?? ''} oninput={(ev) => enCours.changer({ endroit: ev.currentTarget.value })} />
    <ol class="etapes">
      {#each ETAPES_LISTE as e, i (e.nom)}
        <li id="etape-{i}" class:ouverte={b.etape === i} class:faite={fait(i)}>
          <button type="button" class="tete" aria-expanded={b.etape === i} aria-label={`${i + 1}. ${e.nom}, ${e.minutes} min${fait(i) ? ', fait' : ''}`} onclick={() => ouvrir(i)}>
            <span class="rond" aria-hidden="true">{fait(i) ? '✓' : i + 1}</span>
            <span class="nom">{e.nom}</span>
            <span class="temps" class:depasse={b.etape === i && reste <= 0}>{b.etape === i ? compte(reste) : `${e.minutes} min`}</span>
          </button>

          {#if b.etape === i}
            <div class="corps">
              {#if i === 0}
                <textarea class="champ grand" aria-label="Attente devant Dieu" placeholder="Texte libre" value={b.attente ?? ''} use:ajuste={b.attente ?? ''} oninput={(ev) => enCours.changer({ attente: ev.currentTarget.value })}></textarea>
              {:else if i === 1}
                {#each b.blocs as x (x.id)}
                  <article class="passage">
                    <p class="ref">{refBloc(x)}<button type="button" class="retirer" aria-label={`Retirer ${refBloc(x)}`} onclick={() => retirer(x.id)}>×</button></p>
                    <Surligneur bloc={x} version={b.version} />
                  </article>
                {/each}
                <textarea class="champ grand" aria-label="Passage à coller" placeholder={b.blocs.length ? 'Colle un autre passage' : 'Colle le passage ici'} value={b.colle ?? ''} use:ajuste={b.colle ?? ''} oninput={(ev) => enCours.changer({ colle: ev.currentTarget.value })}></textarea>
                {#if sansRef}<input class="champ" aria-label="Référence du passage" placeholder="Référence, ex. Actes 3:6-7" bind:value={reference} />{/if}
                <button type="button" class="pilule" disabled={!b.colle?.trim()} onclick={() => ajouterColle()}>Ajouter le passage</button>
              {:else if i === 2}
                {#each b.blocs as x (x.id)}
                  {@const ici = choisi?.id === x.id}
                  <article class="passage" class:choisi={ici}>
                    <button type="button" class="texte" aria-pressed={ici} aria-label={`Écrire sur ${refBloc(x)}`} onclick={() => choisir(x.id)}>
                      <span class="ref">{refBloc(x)}</span>
                    </button>
                    <Surligneur bloc={x} version={b.version} choisir={ici} />
                    <ol class="points">
                      {#each x.points as p, n (p.id)}
                        <li><span class="num">{n + 1}.</span><textarea class="champ" aria-label={`Point ${n + 1} de ${refBloc(x)}`} rows="1" value={p.t} use:ajuste={p.t} oninput={(ev) => corriger(p.id, ev.currentTarget.value)}></textarea></li>
                      {/each}
                      {#if ici}
                        <li><span class="num">{x.points.length + 1}.</span><textarea class="champ" aria-label="Nouveau point" rows="1" enterkeyhint="enter" placeholder="Écris ton point, puis Entrée" value={b.saisie.bloc === x.id ? b.saisie.texte : ''} use:ajuste={b.saisie.texte} oninput={(ev) => ecrire(ev.currentTarget.value)} onkeydown={entree}></textarea>
                          <button type="button" class="ok" aria-label="Ajouter le point" disabled={!b.saisie.texte.trim()} onclick={ajouterLePoint}>OK</button></li>
                      {/if}
                    </ol>
                  </article>
                {:else}
                  <p class="discret">Aucun passage pour le moment.</p>
                  <button type="button" class="pilule" onclick={() => ouvrir(1)}>Coller un passage</button>
                {/each}
              {:else if i === 3}
                {#each points as p (p.id)}
                  <div class="priere">
                    <p class="vu">{p.n}. {p.t}</p>
                    <textarea class="champ" aria-label={`Prière sur le point ${p.n}`} rows="1" placeholder="Ta prière (Entrée : 1., 2.)" value={b.prieres?.[p.id] ?? ''} use:ajuste={b.prieres?.[p.id] ?? ''} oninput={(ev) => prier(p.id, ev.currentTarget.value)} onkeydown={(ev) => numeroter(ev, p.id)}></textarea>
                  </div>
                {:else}
                  <p class="discret">Aucun point écrit pour le moment.</p>
                {/each}
              {:else}
                <input class="champ titre" aria-label="Titre de la RDQD" placeholder="Le titre de ta RDQD" value={b.titre ?? ''} oninput={(ev) => enCours.changer({ titre: ev.currentTarget.value })} />
                {#if pasOuvert || b.pas}
                  <input class="champ" aria-label="Un pas d’obéissance" placeholder="Ce que tu vas faire aujourd’hui" value={b.pas} oninput={(ev) => enCours.changer({ pas: ev.currentTarget.value })} />
                {:else}
                  <button type="button" class="lien" onclick={() => (pasOuvert = true)}>+ Un pas d’obéissance (facultatif)</button>
                {/if}
              {/if}
            </div>
          {/if}
        </li>
      {/each}
    </ol>
    <button type="button" class="lien abandon" onclick={abandonner}>{confirme ? 'Toucher encore : abandonner sans rien garder' : 'Abandonner'}</button>
  {/if}
</Coque>

<style>
  .total { margin: -6px 0 14px; color: var(--gris); font-size: 14px; }
  .endroit { min-height: 48px; margin: 0 0 10px; }
  .chrono { font-variant-numeric: tabular-nums; color: var(--encre); font-weight: 600; }
  .etapes { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
  .etapes > li { border: 1px solid var(--trait); border-radius: 18px; background: var(--carte-papier); scroll-margin-top: 12px; }
  .etapes > li.ouverte { border-color: var(--encre); }
  .tete { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 10px 16px; background: none; border: 0; color: var(--encre); text-align: left; }
  .rond { flex: none; width: 30px; height: 30px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 1px solid var(--moyen); font-size: 14px; font-weight: 600; color: var(--gris); }
  .ouverte .rond { border: 2.5px solid var(--rouge); color: var(--encre); }
  .faite .rond { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .nom { flex: 1; min-width: 0; font-family: var(--serif); font-size: 19px; line-height: 1.2; }
  .temps { flex: none; font-size: 13px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .ouverte .temps { font-family: var(--serif); font-size: 26px; color: var(--encre); }
  .temps.depasse { color: var(--rouge); }
  .corps { display: flex; flex-direction: column; gap: 10px; padding: 0 16px 16px; }
  .champ { width: 100%; box-sizing: border-box; font-size: 16px; line-height: 1.45; }
  .grand { min-height: 120px; }
  .titre { min-height: 52px; font-family: var(--serif); font-size: 22px; }
  .passage { border-left: 2px solid var(--trait); padding-left: 12px; }
  .passage.choisi { border-left-color: var(--rouge); }
  .texte { display: block; width: 100%; padding: 0; background: none; border: 0; color: var(--encre); text-align: left; }
  .ref { display: flex; justify-content: space-between; align-items: center; font-family: var(--serif); font-size: 19px; }
  .ok { flex: none; min-width: 44px; min-height: 44px; border-radius: 22px; border: 1.5px solid var(--encre); background: none; color: var(--encre); font-size: 13px; font-weight: 600; }
  .ok:disabled { border-color: var(--trait); color: var(--gris); }
  .retirer { min-width: 44px; min-height: 36px; background: none; border: 0; color: var(--gris); font-size: 22px; }
  .points { list-style: none; margin: 8px 0 0; padding: 0; }
  .points li { display: flex; gap: 8px; align-items: flex-start; margin-top: 6px; }
  .num { flex: none; min-width: 22px; padding-top: 12px; font-weight: 600; font-size: 15px; }
  .priere { display: flex; flex-direction: column; gap: 6px; }
  .vu { margin: 0; font-size: 14px; line-height: 1.4; color: var(--gris); overflow-wrap: anywhere; }
  .pilule { align-self: flex-start; min-height: 44px; padding: 0 18px; border-radius: 22px; border: 1.5px solid var(--encre); background: none; color: var(--encre); font-size: 15px; font-weight: 600; }
  .pilule:disabled { border-color: var(--trait); color: var(--gris); }
  .lien { min-height: 44px; }
  .abandon { display: block; margin: 16px auto 0; color: var(--gris); }
</style>
