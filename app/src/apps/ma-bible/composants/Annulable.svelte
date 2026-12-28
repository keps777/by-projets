<script lang="ts">
  // « Fait · Annuler » : disparaît seul après quelques secondes.
  let { message, onannuler, onfini }: { message: string; onannuler: () => void; onfini: () => void } = $props();
  $effect(() => {
    void message;
    const t = setTimeout(onfini, 7000);
    return () => clearTimeout(t);
  });
</script>

<div class="annulable" role="status"><span>{message}</span><button type="button" onclick={() => { onannuler(); onfini(); }}>Annuler</button></div>
