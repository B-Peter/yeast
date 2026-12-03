<script lang="ts">
import { app } from "../state.svelte.js";
import Back from "../ui/Back.svelte";
import Icon, { type IconName } from "../ui/Icon.svelte";

const KIT: { id: string; name: string; note: string; icon: IconName; bg: string }[] = [
  { id: "jar", name: "Clean jar", note: "Scald it if unsure", icon: "jar", bg: "#FFFFFF" },
  { id: "towel", name: "Towel", note: "To cover the jar", icon: "towel", bg: "#FF6B3D" },
  { id: "flour", name: "Flour", note: "About 1 kg", icon: "flour", bg: "#FFC83D" },
  { id: "water", name: "Water", note: "Lukewarm", icon: "water", bg: "#5B86FF" },
  { id: "scale", name: "Scale", note: "Grams matter", icon: "scale", bg: "#D7F75B" },
  { id: "warm", name: "Warm spot", note: "24 to 26 °C", icon: "thermo", bg: "#34C791" },
];

function toggle(id: string) {
  const kit = app.j.kit.includes(id) ? app.j.kit.filter((k) => k !== id) : [...app.j.kit, id];
  void app.save({ ...app.j, kit });
}

function setTime(key: "breakfast" | "dinner", value: string) {
  if (!/^\d\d:\d\d$/.test(value)) return;
  void app.save({ ...app.j, settings: { ...app.j.settings, [key]: value } });
}

let allSet = $derived(KIT.every((k) => app.j.kit.includes(k.id)));
</script>

<main class="screen no-tabs">
  <div class="top">
    <Back href="#/welcome" />
    <span class="chip">Before day 1</span>
  </div>
  <h1>Get ready</h1>
  <p class="lead">Collect these stickers. Tap each one when you have it.</p>

  <div class="kit">
    {#each KIT as k, i (k.id)}
      {@const got = app.j.kit.includes(k.id)}
      <button type="button" class="item" aria-pressed={got} onclick={() => toggle(k.id)}>
        <span class="tile t{i % 4}" style:background={k.bg}><Icon name={k.icon} size={26} /></span>
        <span class="name">{k.name}</span>
        <span class="note">{k.note}</span>
        {#if got}<span class="tick"><Icon name="check" size={12} stroke={3.4} /></span>{/if}
      </button>
    {/each}
  </div>

  <div class="label">Kovi's mealtimes</div>
  <div class="card times">
    <div class="pair">
      <label>Breakfast
        <input class="time yellow" type="time" value={app.j.settings.breakfast} onchange={(e) => setTime("breakfast", e.currentTarget.value)} />
      </label>
      <label>Dinner
        <input class="time blue" type="time" value={app.j.settings.dinner} onchange={(e) => setTime("dinner", e.currentTarget.value)} />
      </label>
    </div>
    <p class="small muted">About 12 hours apart, so no reminders in the night.</p>
  </div>

  <div class="card cal">
    <span class="cal-ico"><Icon name="bell" /></span>
    <div class="grow">
      <div class="title">Reminders in your Calendar</div>
      <div class="small muted">Two daily alarms at mealtime for the whole week. Your phone keeps them, even offline.</div>
    </div>
    <button type="button" class="btn small secondary" onclick={() => app.calendar()}>Add</button>
  </div>

  <div class="actions">
    <a class="btn" class:disabled={!allSet} href={allSet ? "#/feed" : undefined} aria-disabled={!allSet}>Start: first feed <Icon name="arrow" /></a>
    {#if !allSet}<p class="small muted hint">Tick all six stickers first.</p>{/if}
  </div>
</main>

<style>
  h1 { margin-top: 16px; }
  .kit { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 16px; }
  .item {
    position: relative; border: 2px solid transparent; background: var(--white); border-radius: 22px; padding: 14px 6px 12px;
    display: flex; flex-direction: column; align-items: center; gap: 6px; box-shadow: 0 1px 0 var(--line); cursor: pointer;
    transition: transform 0.2s var(--pop);
  }
  .item:active { transform: scale(0.95); }
  .item[aria-pressed="true"] { border-color: var(--ink); }
  .tile { width: 52px; height: 52px; border-radius: 18px; border: 2.5px solid var(--ink); display: flex; align-items: center; justify-content: center; }
  .t0 { transform: rotate(-6deg); } .t1 { transform: rotate(5deg); } .t2 { transform: rotate(-3deg); } .t3 { transform: rotate(7deg); }
  .name { font-size: 13px; font-weight: 700; line-height: 16px; }
  .note { font-size: 11px; line-height: 14px; color: var(--muted); }
  .tick {
    position: absolute; top: 8px; right: 8px; width: 22px; height: 22px; border-radius: 11px; background: var(--green);
    border: 2px solid var(--ink); display: flex; align-items: center; justify-content: center; animation: tick 0.4s var(--pop);
  }
  .times { padding: 16px; }
  .pair { display: flex; gap: 10px; }
  .pair label { flex: 1; display: flex; flex-direction: column; gap: 6px; font-size: 12px; font-weight: 700; color: var(--muted); }
  .time { height: 48px; border: none; border-radius: 16px; padding: 0 14px; font: 800 22px/24px var(--display); color: var(--ink); width: 100%; }
  .time.yellow { background: var(--yellow-tint); }
  .time.blue { background: var(--blue-tint); }
  .times p { margin: 10px 2px 0; }
  .hint { margin: 0 4px; text-align: center; }
  .cal { margin-top: 12px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; }
  .cal .grow { flex: 1; min-width: 0; }
  .cal .title { font-weight: 700; }
  .cal-ico { width: 40px; height: 40px; flex: none; border-radius: 14px; background: var(--lime); border: 2px solid var(--ink); display: flex; align-items: center; justify-content: center; }
  .btn.disabled { opacity: 0.45; pointer-events: none; }
  @keyframes tick { from { transform: scale(0.3); } to { transform: none; } }
  @media (prefers-reduced-motion: reduce) { .tick, .item { animation: none; transition: none; } }
</style>
