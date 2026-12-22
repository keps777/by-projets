<script lang="ts">
  // Ajouter un équipier (prénom et rôle, rien d'autre) ou corriger son rôle (spec §33).
  import Volet from '../../../ui/Volet.svelte';
  import { MOI, ROLES, type Action } from '../modele.ts';
  import { ajouterMembre, changer, enregistrerMembre, membres, retirer, supprimerMembre } from '../depot.ts';

  let { a, qui, onfermer }: { a: Action; qui: string | null; onfermer: () => void } = $props();
  let prenom = $state(''), role = $state('');
  let confirme = $state(false);

  let avant: string | null = null;
  $effect.pre(() => {
    if (qui !== null && qui !== avant) {
      prenom = membres().find((m) => m.id === qui)?.prenom ?? '';
      role = qui === MOI ? a.monRole : (a.equipe.find((e) => e.m === qui)?.role ?? '');
      confirme = false;
    }
    avant = qui;
  });

  const connus = $derived(membres().filter((m) => !a.equipe.some((e) => e.m === m.id)));
  const mettre = (id: string, r: string) => changer(a.id, (x) => ({ ...x, equipe: [...x.equipe.filter((e) => e.m !== id), { m: id, role: r }] }));

  function enregistrer() {
    if (qui === MOI) changer(a.id, (x) => ({ ...x, monRole: role.trim() }));
    else if (qui) {
      if (!prenom.trim()) return;
      enregistrerMembre({ id: qui, prenom, role });
      changer(a.id, (x) => ({ ...x, equipe: x.equipe.map((e) => (e.m === qui ? { ...e, role: role.trim() } : e)) }));
    } else {
      const id = ajouterMembre(prenom, role);
      if (!id) return;
      mettre(id, role.trim());
    }
    onfermer();
  }
</script>

<Volet ouvert={qui !== null} {onfermer} label={qui ? 'Équipier' : 'Ajouter un équipier'}>
  <form class="formulaire" onsubmit={(e) => { e.preventDefault(); enregistrer(); }}>
    <h2>{qui === MOI ? 'Ton rôle' : qui ? 'Équipier' : 'Ajouter un équipier'}</h2>
    {#if !qui && connus.length}
      <p class="rubrique">Déjà dans ton équipe</p>
      <div class="puces">{#each connus as m (m.id)}<button type="button" class="puce" onclick={() => { mettre(m.id, m.role); onfermer(); }}>{m.prenom}</button>{/each}</div>
    {/if}
    {#if qui !== MOI}
      <label class="rubrique" for="actions-prenom">Prénom</label>
      <input id="actions-prenom" class="champ" bind:value={prenom} autocomplete="off" maxlength="24" />
    {/if}
    <label class="rubrique" for="actions-role">Rôle</label>
    <input id="actions-role" class="champ" bind:value={role} autocomplete="off" maxlength="24" />
    <div class="puces">{#each (qui === MOI ? ['Responsable', ...ROLES] : ROLES) as r (r)}<button type="button" class="puce" aria-pressed={role === r} onclick={() => (role = r)}>{r}</button>{/each}</div>
    <button type="submit" class="noir" disabled={qui !== MOI && !prenom.trim()}>{qui ? 'Enregistrer' : 'Ajouter'}</button>
    {#if qui && qui !== MOI}
      <button type="button" class="lien gris" onclick={() => { changer(a.id, (x) => retirer(x, qui!)); onfermer(); }}>Retirer de cette action</button>
      <button type="button" class="lien gris" onclick={() => { if (!confirme) { confirme = true; return; } supprimerMembre(qui!); onfermer(); }}>{confirme ? 'Oui, supprimer de toutes les actions' : 'Supprimer de l’équipe'}</button>
    {/if}
  </form>
</Volet>
