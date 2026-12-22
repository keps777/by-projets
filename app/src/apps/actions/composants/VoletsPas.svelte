<script lang="ts">
  // Prier, inviter, suivre : les trois volets du chemin (spec §33).
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Volet from '../../../ui/Volet.svelte';
  import Verset from './Verset.svelte';
  import { invitation } from '../logique.ts';
  import { VERSETS, type Action } from '../modele.ts';
  import { changer } from '../depot.ts';

  let { a, volet, onfermer }: { a: Action; volet: string | null; onfermer: () => void } = $props();

  function prier() { changer(a.id, (x) => ({ ...x, priere: aujourdhui() })); onfermer(); dire('Amen'); }
  const inviter = (n: number) => changer(a.id, (x) => ({ ...x, invites: Math.max(0, x.invites + n) }));
  async function copier() {
    try { await navigator.clipboard.writeText(invitation(a)); dire('Invitation copiée'); } catch { dire('Copie impossible'); }
  }
  const faites = (oui: boolean) => { changer(a.id, (x) => ({ ...x, invitationsFaites: oui })); onfermer(); };
  const suivre = (oui: boolean) => { changer(a.id, (x) => ({ ...x, suivi: oui ? aujourdhui() : null })); onfermer(); };
</script>

<Volet ouvert={volet === 'prier'} {onfermer} label="Prier">
  <div class="formulaire">
    <h2>Prier</h2>
    <Verset verset={VERSETS.maitre} />
    <p class="discret">Prie pour les personnes que vous allez rencontrer, pour l’équipe et pour ce lieu.</p>
    <button type="button" class="noir" onclick={prier}>J’ai prié</button>
    {#if a.priere}<button type="button" class="lien gris" onclick={() => { changer(a.id, (x) => ({ ...x, priere: null })); onfermer(); }}>Décocher la prière</button>{/if}
  </div>
</Volet>

<Volet ouvert={volet === 'inviter'} {onfermer} label="Inviter">
  <div class="formulaire">
    <h2>Inviter</h2>
    <p class="discret">Un ami à la fois, avec un mot personnel. L’application n’envoie rien.</p>
    <p class="texte">{invitation(a)}</p>
    <button type="button" class="bouton" onclick={copier}>Copier l’invitation</button>
    <div class="rangee">
      <span class="grandit">Amis invités</span>
      <button type="button" class="rond" aria-label="Un invité de moins" onclick={() => inviter(-1)}>−</button>
      <output>{a.invites}</output>
      <button type="button" class="rond" aria-label="Un invité de plus" onclick={() => inviter(1)}>+</button>
    </div>
    <button type="button" class="noir" onclick={() => faites(true)}>Invitations faites</button>
    {#if a.invitationsFaites}<button type="button" class="lien gris" onclick={() => faites(false)}>Rouvrir les invitations</button>{/if}
  </div>
</Volet>

<Volet ouvert={volet === 'suivre'} {onfermer} label="Suivre">
  <div class="formulaire">
    <h2>Suivre</h2>
    <p>Reprends contact sous trois jours avec ceux qui l’ont demandé.</p>
    <p class="discret">{a.direct.contacts} contact{a.direct.contacts > 1 ? 's' : ''} à cette sortie. Les personnes se suivent dans les applications Winning ; ici, on ne garde que des nombres.</p>
    <a class="lien" href="/winning">Ouvrir Winning</a>
    <button type="button" class="noir" onclick={() => suivre(true)}>Suivi fait</button>
    {#if a.suivi}<button type="button" class="lien gris" onclick={() => suivre(false)}>Rouvrir le suivi</button>{/if}
  </div>
</Volet>

<style>
  .texte { font-family: var(--serif); font-size: 18px; line-height: 1.45; border: 1px solid var(--trait); border-radius: 14px; padding: 12px 14px; user-select: text; }
  output { min-width: 34px; text-align: center; font-family: var(--serif); font-size: 26px; }
  a.lien { align-self: flex-start; }
</style>
