<script lang="ts">
import Bake from "./screens/Bake.svelte";
import CheckIn from "./screens/CheckIn.svelte";
import Feed from "./screens/Feed.svelte";
import GetReady from "./screens/GetReady.svelte";
import Help from "./screens/Help.svelte";
import Journey from "./screens/Journey.svelte";
import Settings from "./screens/Settings.svelte";
import Stickers from "./screens/Stickers.svelte";
import Today from "./screens/Today.svelte";
import Welcome from "./screens/Welcome.svelte";
import { app } from "./state.svelte.js";
import Confetti from "./ui/Confetti.svelte";
import Icon from "./ui/Icon.svelte";
import Sticker from "./ui/Sticker.svelte";

let sticker = $derived(app.stickers[0]);
</script>

{#if !app.ready}
  <div class="splash" aria-busy="true"></div>
{:else}
  {#key app.screen}
    {#if app.screen === "welcome"}<Welcome />
    {:else if app.screen === "ready"}<GetReady />
    {:else if app.screen === "feed"}<Feed />
    {:else if app.screen === "check"}<CheckIn />
    {:else if app.screen === "journey"}<Journey />
    {:else if app.screen === "stickers"}<Stickers />
    {:else if app.screen === "bake"}<Bake />
    {:else if app.screen === "help"}<Help />
    {:else if app.screen === "settings"}<Settings />
    {:else}<Today />{/if}
  {/key}
{/if}

{#if sticker}
  {#key sticker.id}
    <Confetti />
    <div class="scrim">
      <div class="card sheet" role="alertdialog" aria-modal="true" aria-labelledby="new-sticker">
        <Sticker id={sticker.id} size={110} slap />
        <div class="small label-top">New sticker!</div>
        <div id="new-sticker" class="display name">{sticker.name}</div>
        <p class="small muted">{sticker.how}</p>
        <button class="btn" onclick={() => (app.stickers = app.stickers.slice(1))}>Yay!</button>
      </div>
    </div>
  {/key}
{/if}

{#if app.toast}
  {@const error = app.toast.kind === "error"}
  <div class="toast" class:error role="status" aria-live="polite">
    <span class="ico" aria-hidden="true">{#if error}!{:else}<Icon name="check" size={18} />{/if}</span>
    <span class="text">{app.toast.text}</span>
    <button aria-label="Dismiss" onclick={() => (app.toast = null)}><Icon name="close" size={16} stroke={2.4} /></button>
  </div>
{/if}

<style>
  .splash { min-height: 100dvh; }
  .toast {
    position: fixed; z-index: 40; left: 16px; right: 16px; bottom: calc(160px + var(--safe-bottom)); max-width: 480px; margin: 0 auto;
    min-height: 60px; padding: 10px; border-radius: 28px; background: var(--white); color: var(--ink); font-size: 14px; line-height: 19px;
    font-weight: 600; display: flex; align-items: center; gap: 12px;
    box-shadow: 0 0 0 1.5px var(--line), 0 14px 34px rgba(20, 19, 15, 0.16); animation: drop 0.4s var(--pop) both;
  }
  .ico { width: 40px; height: 40px; flex: none; border-radius: 14px; background: var(--lime); display: flex; align-items: center; justify-content: center; font: 800 20px/1 var(--display); }
  .text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .toast.error { box-shadow: 0 0 0 1.5px #e9b5a8, 0 14px 34px rgba(20, 19, 15, 0.16); }
  .toast.error .ico { background: #ffe3d6; color: var(--danger); }
  .toast button { flex: none; width: 40px; height: 40px; border: none; border-radius: 50%; background: var(--bg); color: var(--muted); cursor: pointer; display: flex; align-items: center; justify-content: center; }
  .scrim { position: fixed; inset: 0; z-index: 55; display: flex; align-items: center; justify-content: center; padding: 20px; background: rgba(20, 19, 15, 0.45); }
  .sheet { width: min(340px, 100%); padding: 28px 22px 20px; display: flex; flex-direction: column; align-items: center; text-align: center; box-shadow: 0 18px 40px rgba(20, 19, 15, 0.25); animation: drop 0.35s var(--pop) both; overflow: visible; }
  .label-top { margin-top: 18px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
  .name { font-size: 28px; line-height: 32px; margin-top: 4px; }
  .sheet p { margin: 6px 0 18px; }
  @keyframes drop { from { transform: translateY(16px) scale(0.96); opacity: 0; } to { transform: none; opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .toast, .sheet { animation: none; } }
</style>
