<script lang="ts">
import { CHAPTERS, dayNumber, STARTER_FEEDS, starterFeeds, totalStars } from "../engine.js";
import { app } from "../state.svelte.js";
import { getPhoto } from "../store.js";
import Icon from "../ui/Icon.svelte";
import TabBar from "../ui/TabBar.svelte";

const POS: [number, number][] = [
  [20, 4],
  [142, 24],
  [262, 74],
  [226, 174],
  [106, 204],
  [6, 264],
  [76, 364],
  [196, 394],
];

let feeds = $derived(starterFeeds(app.j));
let today = $derived(Math.min(dayNumber(app.j), 9));
let finished = $derived(!!app.j.readyAt || feeds.length >= STARTER_FEEDS);
let days = $derived(
  CHAPTERS.map((title, i) => {
    const mine = feeds.slice(i * 2, i * 2 + 2);
    const stars = mine.reduce((n, f) => n + f.stars, 0);
    const done = mine.length === 2 && (i + 1 < today || finished);
    const current = !done && i + 1 === today && app.j.phase !== "setup";
    return { n: i + 1, title, stars, done, current, x: POS[i]?.[0] ?? 0, y: POS[i]?.[1] ?? 0 };
  }),
);
let photoIds = $derived(app.j.feeds.map((f) => f.check?.photoId).filter((p): p is string => !!p));

let flip = $state<string[] | null>(null);
let frame = $state(0);

async function play() {
  const urls: string[] = [];
  for (const id of photoIds) {
    const b = await getPhoto(id);
    if (b) urls.push(URL.createObjectURL(b));
  }
  if (urls.length === 0) return;
  flip = urls;
  frame = 0;
}

$effect(() => {
  if (!flip) return;
  const list = flip;
  const t = setInterval(() => (frame = (frame + 1) % list.length), 450);
  return () => clearInterval(t);
});

function close() {
  for (const u of flip ?? []) URL.revokeObjectURL(u);
  flip = null;
}
</script>

<main class="screen">
  <div class="head">
    <div>
      <h1>Kovi's journey</h1>
      <p class="lead">8 chapters, 2 feeds each, then bread.</p>
    </div>
    <span class="chip yellow">{totalStars(app.j)} stars</span>
  </div>

  <div class="map">
    <svg width="350" height="580" viewBox="0 0 350 580" aria-hidden="true">
      <path class="road" d="M54 34 C110 20 130 56 176 54 S290 60 296 104 S300 196 260 204 S180 226 140 234 S30 250 40 294 S70 384 110 394 S190 430 230 424 S300 470 310 514" />
      <path class="dash" d="M54 34 C110 20 130 56 176 54 S290 60 296 104 S300 196 260 204 S180 226 140 234 S30 250 40 294 S70 384 110 394 S190 430 230 424 S300 470 310 514" />
    </svg>
    <ol>
      {#each days as d (d.n)}
        <li class="day" style:left="{d.x}px" style:top="{d.y}px" aria-label="Day {d.n}, {d.title}{d.done ? ', done' : d.current ? ', today' : ''}, {d.stars} stars">
          <span class="node">
            {#if d.current}<span class="ping"></span>{/if}
            <span class="circle display" class:done={d.done} class:current={d.current}>{d.n}</span>
          </span>
          <span class="mini" aria-hidden="true">
            {#each [0, 1, 2, 3, 4, 5] as k (k)}<span class:on={k < d.stars}>★</span>{/each}
          </span>
          <span class="title" class:dim={!d.done && !d.current}>{d.title}</span>
        </li>
      {/each}
      <li class="bread" class:open={!!app.j.readyAt}>
        <a href="#/bake" aria-label="Bread quest{app.j.readyAt ? '' : ', locked until Kovi doubles'}">
          <span class="tile"><Icon name="bread" size={36} stroke={2} /></span>
          <span class="title">Bread quest</span>
        </a>
      </li>
    </ol>
  </div>

  {#if photoIds.length > 1}
    <div class="actions over-tabs">
      <button class="btn secondary" onclick={play}><Icon name="play" /> Play Kovi's flip-book ({photoIds.length} photos)</button>
    </div>
  {/if}

  {#if flip}
    <div class="flip" role="dialog" aria-modal="true" aria-label="Flip-book">
      <img src={flip[frame]} alt="Kovi, photo {frame + 1} of {flip.length}" />
      <button class="btn" onclick={close}>Close</button>
    </div>
  {/if}
  <TabBar active="journey" />
</main>

<style>
  .head { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
  .head .chip { white-space: nowrap; }
  .map { position: relative; width: 350px; height: 580px; margin: 22px auto 0; }
  svg { position: absolute; inset: 0; }
  .road { fill: none; stroke: var(--line); stroke-width: 16; stroke-linecap: round; }
  .dash { fill: none; stroke: var(--white); stroke-width: 3; stroke-dasharray: 2 12; stroke-linecap: round; }
  ol { list-style: none; margin: 0; padding: 0; }
  .day { position: absolute; width: 68px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .node { position: relative; width: 60px; height: 60px; }
  .circle {
    position: absolute; inset: 0; border-radius: 50%; background: var(--white); border: 3px solid var(--ink);
    display: flex; align-items: center; justify-content: center; font-size: 24px;
  }
  .circle.done { background: var(--green); }
  .circle.current { background: var(--lime); }
  .ping { position: absolute; inset: 0; border-radius: 50%; background: var(--lime); animation: ping 1.6s ease-out infinite; }
  .mini { font-size: 12px; letter-spacing: 1px; color: var(--line); }
  .mini .on { color: var(--yellow); -webkit-text-stroke: 0.6px var(--ink); }
  .title { font-size: 11px; line-height: 13px; font-weight: 700; text-align: center; white-space: nowrap; }
  .title.dim { color: var(--muted); }
  .bread { position: absolute; left: 270px; top: 476px; width: 80px; }
  .bread a { display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .tile {
    width: 72px; height: 72px; border-radius: 24px; border: 3px dashed var(--ink); background: var(--white);
    display: flex; align-items: center; justify-content: center; transform: rotate(6deg);
  }
  .tile :global(path) { fill: var(--sun); }
  .bread.open .tile { border-style: solid; background: var(--lime); animation: wiggle 2s ease-in-out infinite; }
  .flip {
    position: fixed; inset: 0; z-index: 50; background: rgba(20, 19, 15, 0.85); display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 20px; padding: 24px;
  }
  .flip img { width: min(360px, 100%); aspect-ratio: 3 / 4; object-fit: cover; border-radius: 28px; border: 4px solid var(--white); }
  .flip .btn { max-width: 360px; }
  @keyframes ping { 0% { transform: scale(1); opacity: 0.7; } 100% { transform: scale(1.6); opacity: 0; } }
  @keyframes wiggle { 0%, 100% { transform: rotate(6deg); } 50% { transform: rotate(-4deg); } }
  @media (prefers-reduced-motion: reduce) { .ping, .bread.open .tile { animation: none; } .ping { opacity: 0.35; } }
  @media (max-width: 380px) { .map { transform: scale(0.92); transform-origin: top left; } }
</style>
