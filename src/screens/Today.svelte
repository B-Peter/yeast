<script lang="ts">
import {
  chapterTitle,
  currentStep,
  dayNumber,
  FRIDGE_GAP,
  feedPlan,
  latestCheck,
  MOOD_LINE,
  mood,
  nextDue,
  OVERDUE,
  STARTER_FEEDS,
  STEPS,
  starterFeeds,
  streak,
  totalStars,
} from "../engine.js";
import { span, times, when } from "../format.js";
import { app } from "../state.svelte.js";
import Icon from "../ui/Icon.svelte";
import Kovi from "../ui/Kovi.svelte";
import TabBar from "../ui/TabBar.svelte";

let j = $derived(app.j);
let now = $derived(app.now);
let m = $derived(mood(j, now));
let due = $derived(nextDue(j));
let plan = $derived(feedPlan(j));
let check = $derived(latestCheck(j));
let last = $derived(j.feeds.at(-1));
let fridge = $derived(j.phase === "fridge");
let ready = $derived(!!j.readyAt && !fridge);
let day = $derived(dayNumber(j));
let feedNo = $derived(starterFeeds(j).length + 1);
let late = $derived(due !== undefined && now > due + OVERDUE);
// Progress of the ring: how much of the gap to the next feed has passed.
let progress = $derived.by(() => {
  if (!last || due === undefined) return 0;
  return Math.min(1, Math.max(0, (now - last.at) / (due - last.at)));
});
const R = 23;
const C = 2 * Math.PI * R;
let needsCheck = $derived(!!last && !last.check && now - last.at < 12 * 3600_000);
let bakeStep = $derived(j.bake ? STEPS[currentStep(j.bake)] : undefined);

let title = $derived(
  fridge
    ? "Kovi is napping in the fridge"
    : ready
      ? "Kovi doubled! Time to bake."
      : chapterTitle(Math.min(day, 8)),
);
let chipText = $derived(
  fridge
    ? `${j.loaves.length} loaf${j.loaves.length === 1 ? "" : "s"} baked`
    : day > 8
      ? `Bonus day ${day - 8} · feed ${feedNo}`
      : `Day ${day} of 8 · feed ${Math.min(feedNo, STARTER_FEEDS)} of ${STARTER_FEEDS}`,
);
</script>

<main class="screen">
  <div class="top">
    <span class="chip">{chipText}</span>
    <div class="right">
      <a href="#/help" class="round" aria-label="Help: is Kovi OK?"><Icon name="help" /></a>
      <a href="#/stickers" class="stars" aria-label="Sticker book, {totalStars(j)} stars">
        <span class="star"><Icon name="star" size={20} stroke={2} /></span>{totalStars(j)}
      </a>
    </div>
  </div>
  <h1>{title}</h1>

  {#if j.bake && bakeStep}
    <a href="#/bake" class="card quest">
      <span class="qi"><Icon name="bread" /></span>
      <span class="grow"><b>Bread quest in progress</b><span class="small muted">Now: {bakeStep.title}</span></span>
      <Icon name="arrow" />
    </a>
  {/if}

  <div class="stage" class:fridge>
    {#if fridge}
      <div class="fridge-box">
        <div class="shelf"></div>
        <div class="kovi"><Kovi mood={m} size={100} band={false} /></div>
        <div class="handle"></div>
      </div>
    {:else}
      <div class="sun"></div>
      <div class="shadow"></div>
      <div class="kovi"><Kovi mood={m} size={176} rise={m === "strong" || m === "hungry" || m === "runny" ? undefined : check?.rise} /></div>
    {/if}
    {#if !fridge}{#key m}<div class="speech display">{MOOD_LINE[m]}</div>{/key}{/if}
  </div>

  {#if !fridge}
    <div class="stats">
      <span class="stat"><b class="display">{check ? times(check.rise) : "–"}</b>grew</span>
      <span class="stat"><b class="display">{check ? `${check.tempC} °C` : "–"}</b>{check && check.tempC < 24 ? "chilly" : "room"}</span>
      <span class="stat"><b class="display">{streak(j)}</b>on-time streak</span>
    </div>
  {/if}

  {#if due !== undefined}
    <div class="card next">
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r={R} fill="none" stroke={late ? "#FFE4D9" : "#E8F8F0"} stroke-width="8" />
        <circle cx="28" cy="28" r={R} fill="none" stroke={late ? "#FF6B3D" : "#34C791"} stroke-width="8" stroke-linecap="round"
          stroke-dasharray={C} stroke-dashoffset={C * (1 - progress)} transform="rotate(-90 28 28)" />
        <path d="M20 26h16M22 26v6a6 6 0 0 0 12 0v-6" fill="none" stroke="#14130F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <div class="grow">
        {#if late}
          <div class="display big">Feed time was {when(due, now)}</div>
          <div class="small muted">{span(now - due)} ago · Kovi is hungry</div>
        {:else}
          <div class="display big">{fridge ? "Weekly snack" : "Next feed"} {when(due, now)}</div>
          <div class="small muted">in {span(due - now)} · {plan.flourG} g flour + {plan.waterG} g water</div>
        {/if}
      </div>
    </div>
  {/if}
  {#if fridge && due !== undefined}
    <p class="small muted note">
      A common habit, not from the recipe: feed once a week ({span(FRIDGE_GAP)}), straight back in the fridge.
      <button type="button" class="link" onclick={() => app.calendar()}>Add a weekly alarm to Calendar</button>
    </p>
  {/if}

  <div class="actions over-tabs">
    {#if ready}
      <a class="btn lime" href="#/bake"><Icon name="bread" /> Start the Bread quest</a>
    {:else if fridge}
      <a class="btn lime" href="#/bake"><Icon name="bread" /> Plan a bake</a>
    {/if}
    {#if needsCheck && !fridge && !ready}
      <a class="btn" class:secondary={late} href="#/check">How's Kovi? Check in</a>
    {/if}
    <a class="btn" class:secondary={(needsCheck && !late) || ready || fridge} href="#/feed">
      <Icon name="bowl" /> {fridge ? "Give the weekly snack" : "Feed Kovi"}
    </a>
  </div>
  <TabBar active="today" />
</main>

<style>
  h1 { margin-top: 14px; }
  .right { display: flex; gap: 8px; }
  .round, .stars {
    height: 44px; border-radius: 22px; background: var(--white); box-shadow: 0 1px 0 var(--line);
    display: flex; align-items: center; justify-content: center; font-weight: 800;
  }
  .round { width: 44px; }
  .stars { padding: 0 14px; gap: 6px; }
  .star { color: var(--ink); display: flex; }
  .star :global(path) { fill: var(--yellow); }
  .quest { margin-top: 12px; display: flex; align-items: center; gap: 12px; padding: 10px 14px; }
  .quest .grow { display: flex; flex-direction: column; flex: 1; }
  .qi { width: 40px; height: 40px; border-radius: 14px; background: var(--lime); border: 2px solid var(--ink); display: flex; align-items: center; justify-content: center; }
  .stage { position: relative; height: 252px; margin-top: 4px; display: flex; align-items: flex-end; justify-content: center; }
  .sun { position: absolute; left: 50%; bottom: 6px; width: 220px; height: 220px; margin-left: -110px; border-radius: 50%; background: var(--sun); }
  .shadow { position: absolute; left: 50%; bottom: 6px; width: 280px; height: 22px; margin-left: -140px; border-radius: 50%; background: var(--ink); opacity: 0.08; }
  .kovi { position: relative; }
  .speech {
    position: absolute; left: 0; top: 14px; max-width: 160px; padding: 10px 14px; border-radius: 20px 20px 20px 6px;
    background: var(--white); border: 3px solid var(--ink); font-size: 16px; line-height: 19px;
    animation: speech 0.5s var(--pop) both, bob 2.8s ease-in-out 0.5s infinite;
  }
  .fridge-box {
    position: relative; width: 190px; height: 230px; border-radius: 34px; background: var(--blue); border: 3px solid var(--ink);
    box-shadow: 0 6px 0 var(--ink); display: flex; align-items: flex-end; justify-content: center; padding: 14px; overflow: visible;
  }
  .fridge-box::before { content: ""; position: absolute; inset: 14px; border-radius: 24px; background: #eef3ff; border: 3px solid var(--ink); }
  .shelf { position: absolute; left: 17px; right: 17px; top: 92px; height: 8px; background: #b8ccff; border-top: 3px solid var(--ink); }
  .fridge-box .kovi { margin-bottom: 4px; }
  .handle { position: absolute; right: -9px; top: 70px; width: 12px; height: 70px; border-radius: 6px; background: var(--lime); border: 3px solid var(--ink); }
  .stage.fridge { height: 244px; }
  .stats { display: flex; gap: 8px; margin-top: 10px; }
  .stat { flex: 1; padding: 10px 0; border-radius: 18px; background: var(--white); text-align: center; font-size: 12px; color: var(--muted); box-shadow: 0 1px 0 var(--line); }
  .stat b { display: block; font-size: 20px; line-height: 24px; color: var(--ink); }
  .next { margin-top: 12px; padding: 14px 16px; display: flex; align-items: center; gap: 14px; }
  .next circle { transition: stroke-dashoffset 0.6s ease; }
  .big { font-size: 20px; line-height: 24px; }
  .note { margin: 10px 6px 0; }
  .link { border: none; background: none; padding: 0; font: inherit; font-weight: 700; color: var(--ink); text-decoration: underline; cursor: pointer; min-height: 44px; }
  @keyframes speech { from { transform: scale(0.6) rotate(-8deg); opacity: 0; } to { transform: rotate(-3deg); opacity: 1; } }
  @keyframes bob { 0%, 100% { transform: rotate(-3deg) translateY(0); } 50% { transform: rotate(-3deg) translateY(-4px); } }
  @media (prefers-reduced-motion: reduce) { .speech { animation: none; transform: rotate(-3deg); } }
</style>
