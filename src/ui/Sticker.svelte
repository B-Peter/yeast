<script lang="ts">
import { BADGE_ART } from "./badgeArt.js";
import Icon from "./Icon.svelte";

let {
  id,
  size = 76,
  got = true,
  tilt = 0,
  slap = false,
}: { id: string; size?: number; got?: boolean; tilt?: number; slap?: boolean } = $props();
let art = $derived(BADGE_ART[id] ?? { icon: "star" as const, bg: "#D7F75B", round: true });
</script>

<span
  class="sticker t{(tilt + 12) % 5}"
  class:got
  class:round={art.round}
  class:slap
  style:width="{size}px"
  style:height="{size}px"
  style:background={got ? art.bg : undefined}
>
  <Icon name={art.icon} size={Math.round(size * (got ? 0.47 : 0.4))} stroke={got ? 2.2 : 2} />
</span>

<style>
  .sticker {
    display: inline-flex; align-items: center; justify-content: center; flex: none;
    border-radius: 22px; background: var(--bg); border: 2.5px dashed #b9b3a6; color: #8a857a;
  }
  .sticker.round { border-radius: 50%; }
  .sticker.got { border: 3px solid var(--ink); box-shadow: 0 4px 0 var(--ink); color: var(--ink); }
  .got.t0 { transform: rotate(-8deg); }
  .got.t1 { transform: rotate(6deg); }
  .got.t2 { transform: rotate(-4deg); }
  .got.t3 { transform: rotate(10deg); }
  .got.t4 { transform: rotate(-6deg); }
  .slap { animation: slap 0.7s var(--pop) 0.15s both; }
  @keyframes slap {
    0% { transform: scale(2) rotate(-30deg); opacity: 0; }
    70% { transform: scale(0.92) rotate(4deg); opacity: 1; }
    100% { transform: scale(1) rotate(-6deg); }
  }
  @media (prefers-reduced-motion: reduce) { .slap { animation: none; } }
</style>
