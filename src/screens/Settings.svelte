<script lang="ts">
import { saveFile } from "../calendar.js";
import { type Journey, newJourney, type Settings, toFridge } from "../engine.js";
import { app } from "../state.svelte.js";
import { clearPhotos } from "../store.js";
import TabBar from "../ui/TabBar.svelte";

let s = $derived(app.j.settings);
let confirmReset = $state(false);

function set<K extends keyof Settings>(key: K, value: Settings[K]) {
  void app.save({ ...app.j, settings: { ...app.j.settings, [key]: value } });
}
function setTime(key: "breakfast" | "dinner", value: string) {
  if (/^\d\d:\d\d$/.test(value)) set(key, value);
}

function exportData() {
  const day = new Date().toISOString().slice(0, 10);
  saveFile(
    `kovi-${day}.json`,
    "application/json",
    JSON.stringify({ kovi: 1, journey: $state.snapshot(app.j) }, null, 2),
  );
  app.notify("Saved. Photos stay on this phone and aren't in the file.");
}

async function importData(e: Event & { currentTarget: HTMLInputElement }) {
  const file = e.currentTarget.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text()) as { kovi?: number; journey?: Journey };
    if (data.kovi !== 1 || !data.journey || !Array.isArray(data.journey.feeds))
      throw new Error("not a Kovi file");
    await app.save({ ...newJourney(), ...data.journey });
    app.notify("Kovi's diary is back!");
  } catch {
    app.notify("That isn't a Kovi backup file.", "error");
  }
}

async function reset() {
  if (!confirmReset) {
    confirmReset = true;
    setTimeout(() => (confirmReset = false), 4000);
    return;
  }
  const badges = app.j.badges;
  await clearPhotos().catch(() => {});
  await app.save({ ...newJourney(), settings: app.j.settings, badges });
  confirmReset = false;
  location.hash = "#/";
}
</script>

<main class="screen">
  <h1>Settings</h1>

  <div class="label">Reminders</div>
  <div class="card">
    <div class="row">
      <div class="grow title">Mealtimes</div>
      <input class="time yellow" type="time" aria-label="Breakfast" value={s.breakfast} onchange={(e) => setTime("breakfast", e.currentTarget.value)} />
      <input class="time blue" type="time" aria-label="Dinner" value={s.dinner} onchange={(e) => setTime("dinner", e.currentTarget.value)} />
    </div>
    <div class="row">
      <div class="grow">
        <div class="title">Add to Calendar</div>
        <div class="small muted">
          {#if app.j.bake}The bread quest steps, with alarms{:else if app.j.phase === "fridge"}The weekly snack, with an alarm{:else}Daily alarms at both mealtimes{/if}.
          Add again after changing mealtimes: it updates the events.
        </div>
      </div>
      <button type="button" class="btn small secondary" onclick={() => app.calendar()}>Add</button>
    </div>
  </div>

  {#if app.j.phase !== "setup"}
    <div class="label">Kovi</div>
    <div class="card">
      {#if app.j.phase === "starter"}
        <div class="row">
          <div class="grow"><div class="title">Fridge mode</div><div class="small muted">A weekly snack instead of 2 feeds a day</div></div>
          <button type="button" class="btn small secondary" onclick={() => app.save(toFridge(app.j))}>Into the fridge</button>
        </div>
      {:else}
        <div class="row">
          <div class="grow"><div class="title">Daily feeds</div><div class="small muted">Kovi is in the fridge now</div></div>
          <button type="button" class="btn small secondary" onclick={() => app.save({ ...app.j, phase: "starter" })}>Wake Kovi up</button>
        </div>
      {/if}
    </div>
  {/if}

  <div class="label">Kovi's diary</div>
  <div class="card">
    <div class="row">
      <div class="grow"><div class="title">Backup</div><div class="small muted">A file you keep, e.g. in iCloud Drive</div></div>
      <button type="button" class="btn small" onclick={exportData}>Export</button>
      <label class="btn small secondary">Import<input class="sr-only" type="file" accept="application/json,.json" onchange={importData} /></label>
    </div>
    <div class="row">
      <div class="grow"><div class="title">Start over</div><div class="small muted">New jar, new journey. Stickers stay.</div></div>
      <button type="button" class="btn small danger" onclick={reset}>{confirmReset ? "Tap again to reset" : "Reset"}</button>
    </div>
  </div>
  <p class="small muted foot">
    Kovi {__APP_VERSION__} · Recipe: Hóvége's starter guide. Everything stays on this phone: Kovi talks to no server.
  </p>
  <TabBar active="settings" />
</main>

<style>
  .time { height: 40px; border: none; border-radius: 12px; background: var(--bg); padding: 0 8px; font: 800 16px/20px var(--display); color: var(--ink); min-width: 0; width: 108px; }
  .time.yellow { background: var(--yellow-tint); }
  .time.blue { background: var(--blue-tint); }
  label.btn { cursor: pointer; }
  .foot { margin: 14px 6px 0; }
</style>
