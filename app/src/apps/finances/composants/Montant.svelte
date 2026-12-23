<script lang="ts">
  // Champ d'un montant : le texte tel que saisi ; la page le lit avec `lireMontant`.
  let { libelle, valeur = $bindable(''), indice = '', onsaisie }: { libelle: string; valeur?: string; indice?: string; onsaisie?: (v: string) => void } = $props();
</script>

<label class="bloc">
  <span>{libelle}</span>
  <input class="champ" type="text" inputmode="decimal" autocomplete="off" placeholder={indice || '0 $'} bind:value={valeur} oninput={(e) => onsaisie?.(e.currentTarget.value)} />
</label>
