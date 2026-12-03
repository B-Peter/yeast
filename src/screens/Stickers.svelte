<script lang="ts">
import { BADGES } from "../engine.js";
import { app } from "../state.svelte.js";
import Back from "../ui/Back.svelte";
import Sticker from "../ui/Sticker.svelte";
import TabBar from "../ui/TabBar.svelte";

let count = $derived(BADGES.filter((b) => b.id in app.j.badges).length);
</script>

<main class="screen">
  <div class="top">
    <Back />
    <span class="chip">{count} of {BADGES.length} collected</span>
  </div>
  <h1>Sticker book</h1>
  <p class="lead">Earn them by caring for Kovi. Nobody else sees them.</p>

  <ul class="card book">
    {#each BADGES as b, i (b.id)}
      {@const got = b.id in app.j.badges}
      <li>
        <Sticker id={b.id} {got} tilt={i} />
        <span class="name" class:dim={!got}>{b.name}</span>
        <span class="how">{b.how}</span>
        {#if got}<span class="sr-only">Collected</span>{/if}
      </li>
    {/each}
  </ul>
  <TabBar active="journey" />
</main>

<style>
  h1 { margin-top: 16px; }
  .book { list-style: none; margin: 18px 0 0; padding: 18px 10px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px 6px; }
  li { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
  .name { font-size: 13px; line-height: 16px; font-weight: 800; margin-top: 4px; }
  .name.dim { color: var(--muted); }
  .how { font-size: 11px; line-height: 14px; color: var(--muted); }
</style>
