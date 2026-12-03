<script lang="ts">
import type { Mood } from "../engine.js";
import Back from "../ui/Back.svelte";
import Kovi from "../ui/Kovi.svelte";

const CARDS: { mood: Mood; title: string; fix: string; assumed?: boolean }[] = [
  {
    mood: "hungry",
    title: "Smells of vinegar",
    fix: "Kovi is hungry. Feed it now with fresh flour and water, and don't skip the next meal.",
  },
  {
    mood: "runny",
    title: "Runny and spreading",
    fix: "Use 1.5 to 2 times the flour next feed: 75 to 100 g with 50 g water.",
  },
  {
    mood: "cold",
    title: "Flat, slow or collapsing",
    fix: "Too cold or draughty. Find a spot at 24 to 26 °C, out of the wind.",
  },
  { mood: "strong", title: "Doubled and bubbly", fix: "Kovi is ready! Start the Bread quest." },
  {
    mood: "sleepy",
    title: "Fuzzy, pink or orange spots",
    fix: "That's mould. Throw it away, scald the jar and start again.",
    assumed: true,
  },
];
</script>

<main class="screen no-tabs">
  <div class="top"><Back /></div>
  <h1>Is Kovi OK?</h1>
  <p class="lead">Find the Kovi that looks like yours.</p>

  <ul class="list">
    {#each CARDS as c (c.title)}
      <li class="card item">
        <Kovi mood={c.mood} size={68} band={false} />
        <div class="grow">
          <div class="head">
            <span class="display t">{c.title}</span>
            {#if c.assumed}<span class="tag">not from the recipe</span>{/if}
          </div>
          <p>{c.fix}</p>
        </div>
      </li>
    {/each}
  </ul>
  <p class="small muted src">Tips from Hóvége's starter guide. Ideal room: 24 to 26 °C. Feed every 12 hours.</p>
</main>

<style>
  h1 { margin-top: 14px; }
  .list { list-style: none; margin: 14px 0 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
  .item { padding: 8px 14px 8px 6px; display: flex; align-items: center; gap: 6px; border-radius: 22px; }
  .grow { flex: 1; }
  .head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .t { font-size: 17px; line-height: 21px; }
  .tag { padding: 2px 8px; border-radius: 10px; background: var(--bg); font-size: 11px; font-weight: 700; color: var(--muted); }
  p { margin: 3px 0 0; font-size: 13px; line-height: 18px; color: #3f3c35; }
  .src { margin: 14px 6px 0; }
</style>
