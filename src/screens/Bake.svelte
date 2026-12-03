<script lang="ts">
import {
  addFold,
  BAKE_MINUTES,
  type Bake,
  bakeStart,
  currentStep,
  FOLDS,
  finishStep,
  latestCheck,
  MIN,
  planBake,
  projectSteps,
  type ScorePattern,
  STEPS,
  startStep,
  stepEnds,
} from "../engine.js";
import { span, timer, times, when } from "../format.js";
import { app } from "../state.svelte.js";
import Confetti from "../ui/Confetti.svelte";
import Icon from "../ui/Icon.svelte";
import Kovi from "../ui/Kovi.svelte";
import TabBar from "../ui/TabBar.svelte";

let j = $derived(app.j);
let b = $derived(j.bake);
let unlocked = $derived(!!j.readyAt || j.phase === "fridge");
let force = $state(false);

// ---- planner
function localInput(t: number): string {
  const d = new Date(t - new Date(t).getTimezoneOffset() * MIN);
  return d.toISOString().slice(0, 16);
}
function earliest(): number {
  const t = Date.now() + BAKE_MINUTES * MIN;
  return Math.ceil(t / (30 * MIN)) * 30 * MIN;
}
let readyText = $state(localInput(earliest()));
let readyAt = $derived(new Date(readyText).getTime());
let startAt = $derived(Number.isFinite(readyAt) ? bakeStart(readyAt) : Number.NaN);
let tooSoon = $derived(!Number.isFinite(startAt) || startAt < Date.now() - 5 * MIN);

function save(next: Bake | undefined) {
  void app.save({ ...app.j, bake: next });
}
function plan() {
  save(planBake(readyAt));
  app.notify("Planned! Tap Calendar to get an alarm for every step.", "ok", 5000);
}
function startNow() {
  const now = Date.now();
  save(startStep(planBake(now + BAKE_MINUTES * MIN), now));
}

// ---- quest
let i = $derived(b ? currentStep(b) : 0);
let step = $derived(STEPS[i]);
let cur = $derived(b?.steps[i]);
let ends = $derived(b ? stepEnds(b) : undefined);
let left = $derived(ends !== undefined ? ends - app.now : undefined);
let projected = $derived(b ? projectSteps(b) : []);
// When the loaf will be cool enough to cut, from the plan as it stands now.
let eta = $derived((projected.at(-1) ?? 0) + (STEPS.at(-1)?.minutes ?? 0) * MIN);
let finished = $state(false);

let tapped = $state<string[]>([]);
let squish = $state(0);
const SIDES = [
  { id: "top", rot: 0, label: "Fold the top" },
  { id: "right", rot: 90, label: "Fold the right side" },
  { id: "bottom", rot: 180, label: "Fold the bottom" },
  { id: "left", rot: 270, label: "Fold the left side" },
];
function tap(id: string) {
  if (!b || tapped.includes(id)) return;
  squish++;
  const next = [...tapped, id];
  if (next.length === 4) {
    tapped = [];
    save(addFold(b, Date.now()));
  } else {
    tapped = next;
  }
}
let smooth = $derived(b ? Math.min(b.folds + tapped.length / 4, FOLDS) / FOLDS : 0);
let doughD = $derived.by(() => {
  const k = Math.round(14 * (1 - smooth));
  return `M75 ${18 + k / 2} C${112 + k} 14 136 ${44 - k} 134 75 C${136 + k / 2} 112 108 ${136 + k / 2} 75 134 C${40 - k} 138 14 108 16 75 C${14 - k / 2} 42 40 ${14 - k} 75 ${18 + k / 2} Z`;
});

const PATTERNS: { id: ScorePattern; label: string; d: string }[] = [
  { id: "ear", label: "One long ear", d: "M8 20 Q12 12 16 4" },
  { id: "cross", label: "Cross", d: "M6 6l12 12M18 6L6 18" },
  { id: "wheat", label: "Wheat", d: "M12 3v18M12 7l-4-3M12 7l4-3M12 12l-4-3M12 12l4-3M12 17l-4-3M12 17l4-3" },
];

async function next() {
  if (!b) return;
  if (!cur?.startedAt) {
    save(startStep(b, Date.now()));
    return;
  }
  if (i >= STEPS.length - 1) {
    await app.finishBake();
    finished = true;
    return;
  }
  save(finishStep(b, Date.now()));
}

function cancel() {
  save(undefined);
}

let check = $derived(latestCheck(j));
</script>

<main class="screen">
  <div class="head">
    <h1>Bread quest</h1>
    {#if b}<span class="chip yellow">Step {Math.min(i + 1, STEPS.length)} of {STEPS.length}</span>{/if}
  </div>

  {#if finished}
    <Confetti />
    <div class="loaf-done">
      <svg width="200" height="150" viewBox="0 0 200 150" aria-hidden="true" class="loaf">
        <path d="M20 110 Q20 40 100 36 Q180 40 180 110 Q180 128 160 128 H40 Q20 128 20 110 Z" fill="#E9A85B" stroke="#14130F" stroke-width="4" />
        <path d="M60 60 Q100 44 140 60" fill="none" stroke="#FFE7B0" stroke-width="7" stroke-linecap="round" />
        <path class="steam" d="M70 28 q-8 -10 0 -20 M100 24 q-8 -10 0 -20 M130 28 q-8 -10 0 -20" fill="none" stroke="#6B675D" stroke-width="3" stroke-linecap="round" />
      </svg>
      <h2 class="display">Your first loaf!</h2>
      <p class="lead">Kovi did it, and so did you. Kovi now naps in the fridge and gets a snack once a week.</p>
      <a class="btn" href="#/">Back to Kovi</a>
    </div>
  {:else if !b && !unlocked && !force}
    <div class="locked">
      <Kovi mood="sleepy" size={150} rise={check?.rise} />
      <h2 class="display">Kovi isn't strong enough yet</h2>
      <p class="lead">The quest opens when Kovi doubles and is full of bubbles{check ? `. Last check: ${times(check.rise)}.` : "."} Usually 7 to 8 days.</p>
      <button class="btn small secondary" onclick={() => (force = true)}>Bake anyway</button>
    </div>
  {:else if !b}
    <div class="card planner">
      <label class="label first" for="ready">When do you want bread?</label>
      <input id="ready" class="when" type="datetime-local" bind:value={readyText} />
      {#if tooSoon}
        <p class="small warn">That's too soon: the quest takes about {span(BAKE_MINUTES * MIN)}.</p>
      {:else}
        <p class="small muted">Start the levain {when(startAt, app.now)}. The whole quest takes about {span(BAKE_MINUTES * MIN)}.</p>
      {/if}
    </div>
    <ol class="card plan-list">
      {#each STEPS as s, k (s.id)}
        <li><span class="num">{k + 1}</span><span class="grow">{s.title}</span><span class="small muted">{s.minutes >= 60 ? span(s.minutes * MIN) : `${s.minutes} min`}</span></li>
      {/each}
    </ol>
    <p class="small muted note">Ingredients: 150 g starter (from the levain), 500 g flour, 10 g salt, 320 ml lukewarm water.</p>
    <div class="actions over-tabs">
      <button class="btn" onclick={plan} disabled={tooSoon}><Icon name="calendar" /> Plan it</button>
      <button class="btn secondary" onclick={startNow}>Start the levain now</button>
    </div>
  {:else if step}
    <div class="card summary">
      <span class="qi"><Icon name="calendar" /></span>
      <div class="grow">
        <b>Bread {when(eta, app.now)}</b>
        <div class="small muted">{cur?.startedAt ? "On the way" : `Levain starts ${when(bakeStart(b.plannedFor), app.now)}`}</div>
      </div>
      <button type="button" class="btn small secondary" onclick={() => app.calendar()} aria-label="Add the quest steps to Calendar"><Icon name="bell" size={18} /> Calendar</button>
    </div>

    <div class="track" role="list" aria-label="Quest track">
      {#each STEPS as s, k (s.id)}
        <span role="listitem" class="sq" class:done={k < i} class:cur={k === i} aria-label="{k + 1}. {s.title}{k < i ? ', done' : k === i ? ', now' : ''}">{k + 1}</span>
      {/each}
    </div>

    <div class="card now">
      <div class="now-head">
        <div>
          <div class="display st">{step.title}</div>
          <div class="small muted">{step.id === "fold" ? `Round ${Math.min(b.folds + 1, FOLDS)} of ${FOLDS} · tap each side` : step.how}</div>
        </div>
        {#if left !== undefined}
          <div class="timer">
            <div class="display t" aria-live="off">{left > 0 ? timer(left) : "Now!"}</div>
            <div class="small muted">{step.id === "fold" ? "next round" : "left"}</div>
          </div>
        {/if}
      </div>

      {#if step.id === "fold" && cur?.startedAt}
        <div class="bowl">
          <div class="rim"></div>
          {#key squish}
            <svg class="ball" class:squish={squish > 0} width="150" height="150" viewBox="0 0 150 150" aria-hidden="true">
              <path d={doughD} fill="#FFE7B0" stroke="#14130F" stroke-width="3" stroke-linejoin="round" />
              <circle cx="58" cy="70" r="5" fill="#14130F" />
              <circle cx="92" cy="70" r="5" fill="#14130F" />
              <path d="M66 88 Q75 96 84 88" fill="none" stroke="#14130F" stroke-width="3" stroke-linecap="round" />
            </svg>
          {/key}
          {#each SIDES as s (s.id)}
            <button type="button" class="side {s.id}" aria-label={s.label} aria-pressed={tapped.includes(s.id)} onclick={() => tap(s.id)} disabled={b.folds >= FOLDS}>
              <span class="arrow r{s.rot}"><Icon name="up" size={22} stroke={2.6} /></span>
            </button>
          {/each}
        </div>
        <div class="dots" aria-label="{b.folds} of {FOLDS} rounds done">
          {#each Array.from({ length: FOLDS }, (_, k) => k) as k (k)}
            <span class:on={k < b.folds} class:cur={k === b.folds}></span>
          {/each}
        </div>
      {:else if step.id === "score"}
        <div class="patterns">
          {#each PATTERNS as p (p.id)}
            <button type="button" aria-pressed={b.score === p.id} onclick={() => save({ ...b, score: p.id })}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d={p.d} /></svg>
              {p.label}
            </button>
          {/each}
        </div>
      {:else}
        <p class="how">{step.how}</p>
      {/if}
    </div>

    {#if i + 1 < STEPS.length}
      <p class="small muted after">
        Then: {STEPS[i + 1]?.title}{projected[i + 1] ? `, around ${when(projected[i + 1] ?? 0, app.now)}` : ""}.
      </p>
    {/if}

    <div class="actions over-tabs">
      <button class="btn" class:lime={i === STEPS.length - 1 && !!cur?.startedAt} onclick={next}>
        {#if !cur?.startedAt}Start: {step.title}
        {:else if i === STEPS.length - 1}I baked my loaf!
        {:else if step.id === "fold" && b.folds < FOLDS}Skip to shaping
        {:else}Done, next step <Icon name="arrow" />{/if}
      </button>
      <button class="btn small danger cancel" onclick={cancel}>Stop the quest</button>
    </div>
  {/if}
  <TabBar active="bake" />
</main>

<style>
  .head { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
  .head .chip { white-space: nowrap; }
  h2 { margin: 12px 0 0; font-size: 26px; line-height: 30px; letter-spacing: -0.01em; }
  .locked, .loaf-done { margin-top: 24px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 4px; }
  .locked .btn { margin-top: 16px; }
  .loaf-done .btn { margin-top: 20px; }
  .loaf { animation: pop 0.6s var(--pop) both; }
  .steam { animation: steam 2s ease-in-out infinite; }
  .planner { margin-top: 16px; padding: 16px; }
  .label.first { display: block; margin-top: 0; }
  .when { width: 100%; height: 52px; border: none; border-radius: 16px; background: var(--yellow-tint); padding: 0 14px; font: 800 20px/24px var(--display); }
  .planner p { margin: 10px 2px 0; }
  .warn { color: var(--danger); font-weight: 600; }
  .plan-list { list-style: none; margin: 12px 0 0; padding: 4px 0; }
  .plan-list li { display: flex; align-items: center; gap: 12px; padding: 6px 14px; font-size: 14px; }
  .num { width: 26px; height: 26px; border-radius: 9px; background: var(--bg); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; }
  .grow { flex: 1; min-width: 0; }
  .note { margin: 10px 6px 0; }
  .summary { margin-top: 14px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; border-radius: 22px; }
  .qi { width: 40px; height: 40px; flex: none; border-radius: 14px; background: var(--green); border: 2.5px solid var(--ink); display: flex; align-items: center; justify-content: center; }
  .track { margin-top: 14px; display: grid; grid-template-columns: repeat(11, minmax(0, 1fr)); gap: 4px; }
  .sq { height: 34px; border-radius: 10px; border: 2px solid var(--line); background: var(--white); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; color: var(--muted); }
  .sq.done { background: var(--green); border-color: var(--ink); color: var(--ink); }
  .sq.cur { background: var(--lime); border-color: var(--ink); color: var(--ink); animation: pop 0.4s var(--pop); }
  .now { margin-top: 14px; padding: 18px 16px 16px; display: flex; flex-direction: column; align-items: center; }
  .now-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; width: 100%; }
  .st { font-size: 24px; line-height: 28px; }
  .timer { text-align: right; flex: none; }
  .timer .t { font-size: 24px; line-height: 28px; font-variant-numeric: tabular-nums; }
  .how { margin: 12px 0 0; width: 100%; font-size: 15px; line-height: 21px; }
  .bowl { position: relative; width: 250px; height: 250px; margin-top: 10px; }
  .rim { position: absolute; left: 35px; top: 35px; width: 180px; height: 180px; border-radius: 50%; background: var(--line); border: 3px solid var(--ink); }
  .ball { position: absolute; left: 50px; top: 50px; }
  .ball path { transition: d 0.4s var(--pop); }
  .squish { animation: squish 0.5s var(--pop); }
  .side { position: absolute; width: 52px; height: 52px; border-radius: 26px; border: 3px solid var(--ink); background: var(--white); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background 0.2s, transform 0.15s var(--pop); }
  .side:active { transform: scale(0.9); }
  .side[aria-pressed="true"] { background: var(--lime); }
  .side.top { left: 99px; top: 0; }
  .side.right { left: 198px; top: 99px; }
  .side.bottom { left: 99px; top: 198px; }
  .side.left { left: 0; top: 99px; }
  .arrow { display: flex; }
  .r90 { transform: rotate(90deg); } .r180 { transform: rotate(180deg); } .r270 { transform: rotate(270deg); }
  .dots { display: flex; gap: 6px; margin-top: 6px; }
  .dots span { width: 22px; height: 10px; border-radius: 5px; background: var(--white); border: 1.5px solid var(--ink); }
  .dots .on { background: var(--green); }
  .dots .cur { background: var(--lime); }
  .patterns { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 14px; justify-content: center; }
  .patterns button { height: 52px; padding: 0 14px; border-radius: 26px; border: 2px solid var(--line); background: var(--white); display: flex; align-items: center; gap: 8px; font-weight: 700; cursor: pointer; }
  .patterns button[aria-pressed="true"] { background: var(--lime); border-color: var(--ink); }
  .after { margin: 10px 6px 0; }
  .cancel { align-self: center; height: 36px; }
  @keyframes pop { from { transform: scale(0.8); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes squish { 0% { transform: scale(1, 1); } 40% { transform: scale(1.12, 0.88); } 100% { transform: scale(1, 1); } }
  @keyframes steam { 0%, 100% { opacity: 0.2; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-4px); } }
  @media (prefers-reduced-motion: reduce) { .loaf, .steam, .sq.cur, .squish { animation: none; } .ball path { transition: none; } }
</style>
