<script lang="ts">
import Icon from "./Icon.svelte";

let { href = "#/", label = "Back" }: { href?: string; label?: string } = $props();
</script>

<a {href} aria-label={label} class="back"><Icon name="back" /></a>

<style>
  .back {
    width: 44px; height: 44px; border-radius: 22px; background: var(--white);
    display: flex; align-items: center; justify-content: center; box-shadow: 0 1px 0 var(--line);
  }
</style>
