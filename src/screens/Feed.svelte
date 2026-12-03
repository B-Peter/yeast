<script lang="ts">
import { feedPlan, nextDue, STARTER_FEEDS, starsFor, starterFeeds } from "../engine.js";
import { clock, span } from "../format.js";
import { app } from "../state.svelte.js";
import Back from "../ui/Back.svelte";
import Confetti from "../ui/Confetti.svelte";
import Icon from "../ui/Icon.svelte";

let j = $derived(app.j);
let plan = $derived(feedPlan(j));
// Fixed when the screen opens, so the "done" view still knows what kind of feed it was.
const first = app.j.feeds.length === 0;
const fridge = app.j.phase === "fridge";
let last = $derived(j.feeds.at(-1));
let recent = $derived(last && app.now - last.at < 4 * 3600_000 ? last : undefined);
let due = $derived(nextDue(j));

let steps = $derived.by(() => {
  if (first) {
    return [
      "Scald a clean jar (or wash it really well)",
      `Add ${plan.flourG} g flour`,
      `Add ${plan.waterG} g lukewarm water`,
      "Mix until no dry flour is left",
      "Cover with the towel, somewhere warm",
    ];
  }
  return [
    fridge ? "Take Kovi out of the fridge, then scald a clean jar" : "Scald a clean jar",
    `Weigh ${plan.starterG} g of Kovi into it`,
    `Add ${plan.flourG} g flour`,
    `Add ${plan.waterG} g lukewarm water`,
    "Mix until no dry flour is left",
    fridge ? "Cover and put Kovi back in the fridge" : "Cover with the towel, somewhere warm",
  ];
});

let at = $state(0);
let done = $state(false);
let stars = $state(0);
let puff = $state(0);

function next() {
  at += 1;
  puff += 1;
}

async function finish() {
  stars = starsFor(Date.now(), due);
  await app.feed();
  done = true;
}

let feedNo = $derived(starterFeeds(j).length + (done ? 0 : 1));
</script>

<main class="screen no-tabs">
  <div class="top">
    <Back />
    <span class="chip orange">
      {#if fridge}Weekly snack{:else}Feed {Math.min(feedNo, STARTER_FEEDS)} of {STARTER_FEEDS}{/if} · {clock(app.now)}
    </span>
  </div>

  {#if done}
    <Confetti />
    <div class="done">
      <div class="stars" aria-label="{stars} stars">
        {#each [1, 2, 3] as n (n)}
          <span class="s s{n}" class:on={n <= stars}><Icon name="star" size={46} stroke={2} /></span>
        {/each}
      </div>
      <h1 class="hero">Yum! Kovi is fed.</h1>
      <p class="lead">
        {#if stars === 3}Right on time. +3 stars!{:else if stars === 2}A little off schedule. +2 stars.{:else}Late, but Kovi is grateful. +1 star.{/if}
      </p>
      {#if nextDue(app.j) !== undefined}
        <p class="lead">Next meal: {clock(nextDue(app.j) ?? 0)}.</p>
      {/if}
    </div>
    <div class="actions">
      {#if first || fridge}
        <a class="btn" href="#/">See Kovi</a>
      {:else}
        <a class="btn" href="#/check">Check-in now</a>
        <a class="btn secondary" href="#/">Later</a>
      {/if}
    </div>
  {:else}
    <h1>{first ? "Kovi's first meal!" : fridge ? "Snack time" : "Meal time!"}</h1>
    {#if recent}
      <p class="lead warn">You fed Kovi {span(app.now - recent.at)} ago. Feeding again so soon is too much.</p>
    {/if}

    <div class="recipe">
      {#if !first}
        <div class="ing"><span class="blob dough display">{plan.starterG} g</span><span>Kovi</span></div>
        <span class="plus display">+</span>
      {/if}
      <div class="ing"><span class="blob flour display">{plan.flourG} g</span><span>Flour</span></div>
      <span class="plus display">+</span>
      <div class="ing"><span class="blob water display">{plan.waterG} g</span><span>Water</span></div>
    </div>
    {#if plan.why}<p class="small why">{plan.why}</p>{/if}

    <ol class="card steps">
      {#each steps as text, i (i)}
        <li class:current={i === at} class:done={i < at}>
          {#if i < at}
            <span class="dot ok"><Icon name="check" size={16} stroke={3.2} /></span>
          {:else}
            <span class="dot">{i + 1}</span>
          {/if}
          <span class="text">{text}</span>
        </li>
      {/each}
    </ol>
    {#if !first}
      <p class="small muted discard">The rest of the old starter goes in a discard jar or the bin.</p>
    {/if}

    {#key puff}{#if puff}<div class="puff" aria-hidden="true"></div>{/if}{/key}

    <div class="actions">
      {#if at < steps.length}
        <button class="btn" onclick={next}>Done: step {at + 1} of {steps.length}</button>
      {:else}
        <button class="btn lime" onclick={finish}><Icon name="bowl" /> I fed Kovi</button>
      {/if}
    </div>
  {/if}
</main>

<style>
  h1 { margin-top: 16px; }
  .warn { color: var(--danger); }
  .recipe { margin-top: 16px; display: flex; align-items: center; justify-content: center; gap: 8px; }
  .ing { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; }
  .blob { width: 82px; height: 82px; border-radius: 50%; border: 3px solid var(--ink); display: flex; align-items: center; justify-content: center; font-size: 22px; }
  .dough { background: var(--dough); }
  .flour { background: var(--yellow); }
  .water { background: var(--blue); color: var(--white); }
  .plus { font-size: 26px; }
  .why { margin: 10px 4px 0; padding: 8px 12px; border-radius: 14px; background: var(--yellow-tint); font-weight: 600; }
  .steps { list-style: none; margin: 18px 0 0; padding: 0; }
  .steps li { min-height: 56px; padding: 8px 14px; display: flex; align-items: center; gap: 12px; transition: background 0.3s; }
  .steps li + li { border-top: 1px solid var(--line); }
  .steps li.current { background: var(--yellow-tint); font-weight: 800; }
  .steps li.done .text { color: var(--muted); }
  .dot {
    width: 32px; height: 32px; flex: none; border-radius: 16px; border: 2px solid var(--line); color: var(--muted);
    display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 14px;
  }
  .current .dot { border-color: var(--ink); color: var(--ink); }
  .dot.ok { background: var(--lime); border-color: var(--ink); color: var(--ink); animation: tick 0.45s var(--pop) both; }
  .discard { margin: 10px 6px 0; }
  .puff {
    position: fixed; left: 50%; bottom: 120px; width: 120px; height: 120px; margin-left: -60px; border-radius: 50%; pointer-events: none;
    background: radial-gradient(circle, rgba(255, 241, 201, 0.95) 0%, rgba(255, 241, 201, 0) 70%); animation: puff 0.7s ease-out both;
  }
  .done { margin-top: 24px; text-align: center; }
  .stars { display: flex; justify-content: center; gap: 6px; }
  .s { color: #b9b3a6; animation: starpop 0.5s var(--pop) both; }
  .s :global(path) { fill: var(--line); }
  .s.on { color: var(--ink); }
  .s.on :global(path) { fill: var(--yellow); }
  .s2 { animation-delay: 0.15s; margin-top: -14px; }
  .s3 { animation-delay: 0.3s; }
  .done h1 { margin-top: 18px; }
  @keyframes tick { from { transform: scale(0.4); } to { transform: none; } }
  @keyframes puff { from { transform: scale(0.3); opacity: 1; } to { transform: scale(1.8) translateY(-40px); opacity: 0; } }
  @keyframes starpop { from { transform: scale(0) rotate(-40deg); } to { transform: none; } }
  @media (prefers-reduced-motion: reduce) { .dot.ok, .puff, .s { animation: none; } .puff { display: none; } }
</style>
