<script lang="ts">
import { type Check, reaction, type Smell, type Texture } from "../engine.js";
import { times } from "../format.js";
import { app } from "../state.svelte.js";
import { putPhoto, shrinkPhoto } from "../store.js";
import Back from "../ui/Back.svelte";
import Icon from "../ui/Icon.svelte";
import Kovi from "../ui/Kovi.svelte";

const prev = app.j.feeds.at(-1)?.check;
let rise = $state(prev?.rise ?? 1.3);
let bubbles = $state<0 | 1 | 2>(prev?.bubbles ?? 1);
let smell = $state<Smell>(prev?.smell ?? "yeasty");
let texture = $state<Texture>(prev?.texture ?? "batter");
let tempC = $state(prev?.tempC ?? 25);
let photoId = $state<string | undefined>(undefined);
let photoUrl = $state<string | undefined>(undefined);
let saving = $state(false);

let c = $derived<Check>({ rise, bubbles, smell, texture, tempC });
let r = $derived(reaction(c));

const BUBBLES: { v: 0 | 1 | 2; label: string }[] = [
  { v: 0, label: "None" },
  { v: 1, label: "A few" },
  { v: 2, label: "Lots" },
];
const SMELLS: { v: Smell; label: string }[] = [
  { v: "yeasty", label: "Yeasty" },
  { v: "sour", label: "Sour" },
  { v: "vinegar", label: "Vinegar" },
  { v: "acetone", label: "Nail polish" },
];
const TEXTURES: { v: Texture; label: string }[] = [
  { v: "thick", label: "Thick" },
  { v: "batter", label: "Pancake batter" },
  { v: "runny", label: "Runny" },
];

async function onPhoto(e: Event & { currentTarget: HTMLInputElement }) {
  const file = e.currentTarget.files?.[0];
  if (!file) return;
  try {
    const blob = await shrinkPhoto(file);
    const id = `p${Date.now()}`;
    await putPhoto(id, blob);
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = URL.createObjectURL(blob);
    photoId = id;
  } catch {
    app.notify("Couldn't read that photo.", "error");
  }
}

async function save() {
  saving = true;
  await app.check({ ...c, ...(photoId ? { photoId } : {}) });
  app.notify(r.text);
  location.hash = "#/";
}
</script>

<main class="screen no-tabs">
  <div class="top">
    <Back />
    <span class="chip blue">10-second check-in</span>
  </div>
  <h1>How's Kovi?</h1>

  {#if app.j.feeds.length === 0}
    <p class="lead">Feed Kovi first, then come back to check how it grows.</p>
  {:else}
    <div class="card hero-card">
      <Kovi mood={r.mood} size={96} rise={r.mood === "strong" || r.mood === "runny" ? undefined : rise} />
      <div class="grow">
        {#key r.text}<div class="display react">{r.text}</div>{/key}
        <label class="rise">How high did it grow above the band?
          <input type="range" min="1" max="2.5" step="0.1" bind:value={rise} aria-valuetext={times(rise)} />
        </label>
        <span class="display">{times(rise)}{rise >= 2 ? " · doubled!" : ""}</span>
      </div>
    </div>

    <fieldset>
      <legend class="label">Bubbles</legend>
      <div class="opts">
        {#each BUBBLES as o (o.v)}
          <button type="button" aria-pressed={bubbles === o.v} onclick={() => (bubbles = o.v)}><span class="dot"></span>{o.label}</button>
        {/each}
      </div>
    </fieldset>
    <fieldset>
      <legend class="label">Smell</legend>
      <div class="opts">
        {#each SMELLS as o (o.v)}
          <button type="button" aria-pressed={smell === o.v} onclick={() => (smell = o.v)}><span class="dot"></span>{o.label}</button>
        {/each}
      </div>
    </fieldset>
    <fieldset>
      <legend class="label">Texture</legend>
      <div class="opts">
        {#each TEXTURES as o (o.v)}
          <button type="button" aria-pressed={texture === o.v} onclick={() => (texture = o.v)}><span class="dot"></span>{o.label}</button>
        {/each}
      </div>
    </fieldset>

    <label class="label temp">Room · {tempC} °C {tempC >= 24 && tempC <= 26 ? "· comfy" : tempC < 24 ? "· chilly" : "· warm"}
      <span class="track">
        <span class="zone"></span>
        <input type="range" min="16" max="32" step="1" bind:value={tempC} aria-valuetext="{tempC} °C" />
      </span>
    </label>

    {#if photoUrl}<img class="photo" src={photoUrl} alt="Kovi today" />{/if}
  {/if}

  {#if app.j.feeds.length > 0}
    <div class="actions row-actions">
      <label class="cam" aria-label="Add a photo">
        <Icon name="camera" size={22} />
        <input type="file" accept="image/*" capture="environment" onchange={onPhoto} class="sr-only" />
      </label>
      <button class="btn" onclick={save} disabled={saving}>Save check-in</button>
    </div>
  {/if}
</main>

<style>
  h1 { margin-top: 14px; }
  .hero-card { margin-top: 12px; padding: 10px 16px 10px 8px; display: flex; align-items: center; gap: 8px; }
  .hero-card .grow { flex: 1; display: flex; flex-direction: column; gap: 6px; }
  .react { font-size: 17px; line-height: 21px; animation: pop 0.4s var(--pop); }
  .rise { font-size: 12px; font-weight: 700; color: var(--muted); display: flex; flex-direction: column; gap: 4px; }
  input[type="range"] { width: 100%; accent-color: var(--ink); height: 32px; margin: 0; }
  fieldset { border: none; margin: 0; padding: 0; }
  fieldset .label { padding: 0; margin: 14px 0 6px; }
  .opts { display: flex; gap: 8px; flex-wrap: wrap; }
  .opts button {
    height: 44px; padding: 0 14px; border-radius: 22px; border: 2px solid var(--line); background: var(--white);
    font-weight: 700; font-size: 14px; display: flex; align-items: center; gap: 6px; cursor: pointer; transition: transform 0.15s var(--pop);
  }
  .opts button:active { transform: scale(0.94); }
  .opts button[aria-pressed="true"] { background: var(--lime); border-color: var(--ink); }
  .dot { width: 14px; height: 14px; border-radius: 7px; border: 2px solid var(--ink); background: var(--white); }
  [aria-pressed="true"] .dot { background: var(--ink); }
  .temp { display: flex; flex-direction: column; gap: 6px; margin-top: 16px; }
  .track { position: relative; display: block; height: 32px; }
  .zone { position: absolute; left: 50%; width: 12.5%; top: 10px; height: 12px; border-radius: 6px; background: var(--green); opacity: 0.45; }
  .track input { position: absolute; inset: 0; }
  .photo { margin-top: 14px; width: 100%; max-height: 220px; object-fit: cover; border-radius: 22px; border: 3px solid var(--ink); }
  .row-actions { flex-direction: row; }
  .cam {
    width: 56px; height: 56px; flex: none; border-radius: 28px; border: 1.5px solid var(--line); background: var(--white);
    display: flex; align-items: center; justify-content: center; cursor: pointer;
  }
  @keyframes pop { from { transform: scale(0.85); opacity: 0; } to { transform: none; opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .react { animation: none; } }
</style>
