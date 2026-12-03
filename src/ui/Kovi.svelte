<script lang="ts">
// Kovi, the starter in a jar. Its look follows the mood; `rise` (1 = just
// fed, 2 = doubled) sets the dough level instead, for a real check-in.
import type { Mood } from "../engine.js";

let {
  mood = "happy",
  size = 200,
  band = true,
  rise,
}: { mood?: Mood; size?: number; band?: boolean; rise?: number } = $props();

const TOP: Record<Mood, number> = {
  sleepy: 150,
  happy: 128,
  hungry: 146,
  cold: 140,
  runny: 166,
  bubbly: 104,
  strong: 60,
};
const LABEL: Record<Mood, string> = {
  sleepy: "Kovi is sleepy",
  happy: "Kovi is happy",
  hungry: "Kovi is hungry",
  cold: "Kovi is cold",
  runny: "Kovi is runny",
  bubbly: "Kovi is bubbly",
  strong: "Kovi doubled and is ready",
};

const SPOTS: [number, number, number][] = [
  [50, 0.78, 5],
  [152, 0.56, 4],
  [44, 0.4, 3.5],
  [156, 0.88, 6],
  [70, 0.94, 4],
  [134, 0.96, 3],
  [100, 0.9, 5],
  [150, 0.28, 3],
  [52, 0.2, 4],
];
const COUNT: Record<Mood, number> = {
  sleepy: 2,
  happy: 4,
  hungry: 1,
  cold: 1,
  runny: 3,
  bubbly: 9,
  strong: 9,
};

let T = $derived(
  rise === undefined ? TOP[mood] : Math.max(56, Math.min(170, Math.round(150 - (rise - 1) * 90))),
);
let runny = $derived(mood === "runny");
let dough = $derived(
  runny
    ? `M10 ${T} Q30 ${T - 8} 50 ${T} T90 ${T} T130 ${T} T170 ${T} T210 ${T} V250 H10 Z`
    : `M10 ${T} Q55 ${T - 14} 100 ${T} T190 ${T} V250 H10 Z`,
);
// The face sits below the rubber band (y 150-158), whatever the level.
let eyeY = $derived(Math.max(172, Math.min(T + 30, 196)));
let y = $derived(eyeY + 20);
let eyes = $derived.by(() => {
  if (mood === "happy" || mood === "cold") return { r: 7 };
  if (mood === "hungry") return { r: 9.5 };
  if (mood === "sleepy") {
    return { l: `M73 ${eyeY} Q82 ${eyeY + 7} 91 ${eyeY}`, rr: `M109 ${eyeY} Q118 ${eyeY + 7} 127 ${eyeY}` };
  }
  if (mood === "runny") {
    return {
      l: `M73 ${eyeY - 3} Q82 ${eyeY + 4} 91 ${eyeY + 3}`,
      rr: `M109 ${eyeY + 3} Q118 ${eyeY + 4} 127 ${eyeY - 3}`,
    };
  }
  return {
    l: `M73 ${eyeY + 3} Q82 ${eyeY - 8} 91 ${eyeY + 3}`,
    rr: `M109 ${eyeY + 3} Q118 ${eyeY - 8} 127 ${eyeY + 3}`,
  };
});
let mouth = $derived.by(() => {
  switch (mood) {
    case "strong":
      return { d: `M84 ${y - 2} Q100 ${y + 22} 116 ${y - 2} Z`, fill: "#14130F" };
    case "hungry":
      return {
        d: `M92 ${y} Q100 ${y - 8} 108 ${y} Q108 ${y + 14} 100 ${y + 14} Q92 ${y + 14} 92 ${y} Z`,
        fill: "#14130F",
      };
    case "sleepy":
      return { d: `M96 ${y + 4} a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0`, fill: "none" };
    case "cold":
      return { d: `M86 ${y + 4} l4.6 -4 l4.6 4 l4.6 -4 l4.6 4 l4.6 -4 l4.6 4`, fill: "none" };
    case "runny":
      return { d: `M88 ${y + 6} Q94 ${y} 100 ${y + 6} T112 ${y + 6}`, fill: "none" };
    default:
      return { d: `M88 ${y} Q100 ${y + 13} 112 ${y}`, fill: "none" };
  }
});
let bubbles = $derived(
  SPOTS.slice(0, COUNT[mood]).map(([x, f, r], i) => ({
    x,
    y: Math.round(T + 14 + f * (220 - T - 14)),
    r,
    d: i % 3,
  })),
);
let motion = $derived(
  mood === "hungry"
    ? "shake"
    : mood === "cold"
      ? "shiver"
      : mood === "sleepy" || runny
        ? "breathe"
        : "bounce",
);
const uid = `kj${Math.random().toString(36).slice(2, 8)}`;
</script>

<svg width={size} height={Math.round(size * 1.3)} viewBox="0 -20 200 260" role="img" aria-label={LABEL[mood]} class="kovi">
  <defs>
    <clipPath id={uid}><rect x="30" y="46" width="140" height="180" rx="38" /></clipPath>
  </defs>
  <rect x="28" y="44" width="144" height="184" rx="40" fill="#FFFFFF" fill-opacity="0.75" />
  <g clip-path="url(#{uid})">
    <g class="body {motion}">
      <path class="dough" d={dough} fill={mood === "cold" ? "#DCE5FF" : "#FFE7B0"} stroke="#14130F" stroke-width="3" stroke-linejoin="round" />
      {#each bubbles as b, i (i)}
        <circle class="bubble d{b.d}" cx={b.x} cy={b.y} r={b.r} fill="#FFFFFF" fill-opacity="0.7" stroke="#14130F" stroke-width="1.6" />
      {/each}
      <circle cx="68" cy={eyeY + 12} r="8" fill="#FF8A66" fill-opacity="0.55" />
      <circle cx="132" cy={eyeY + 12} r="8" fill="#FF8A66" fill-opacity="0.55" />
      {#if eyes.r}
        <g class="blink">
          <circle cx="82" cy={eyeY} r={eyes.r} fill="#14130F" />
          <circle cx="118" cy={eyeY} r={eyes.r} fill="#14130F" />
          <circle cx="84.5" cy={eyeY - 2.5} r="2.6" fill="#FFFFFF" />
          <circle cx="120.5" cy={eyeY - 2.5} r="2.6" fill="#FFFFFF" />
        </g>
      {:else}
        <path d={eyes.l} fill="none" stroke="#14130F" stroke-width="3.4" stroke-linecap="round" />
        <path d={eyes.rr} fill="none" stroke="#14130F" stroke-width="3.4" stroke-linecap="round" />
      {/if}
      <path d={mouth.d} fill={mouth.fill} stroke="#14130F" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  </g>
  {#if band}
    <rect x="25" y="150" width="150" height="8" rx="4" fill="#D7F75B" stroke="#14130F" stroke-width="2" />
  {/if}
  <rect x="28" y="44" width="144" height="184" rx="40" fill="none" stroke="#14130F" stroke-width="4" />
  <path d="M46 84 V128 M46 140 V148" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" />
  {#if mood === "strong"}
    <path d="M40 52 Q46 8 100 6 Q154 8 160 52 Z" fill="#FFE7B0" stroke="#14130F" stroke-width="3" stroke-linejoin="round" />
    <circle cx="72" cy="34" r="4" fill="#FFFFFF" stroke="#14130F" stroke-width="1.6" />
    <circle cx="128" cy="26" r="5" fill="#FFFFFF" stroke="#14130F" stroke-width="1.6" />
  {/if}
  <g class:popped={mood === "strong"} class="towel">
    <rect x="30" y="30" width="140" height="24" rx="10" fill="#FF6B3D" stroke="#14130F" stroke-width="3" />
    <path d="M58 32 V52 M86 32 V52 M114 32 V52 M142 32 V52" stroke="#FFFFFF" stroke-width="5" stroke-opacity="0.75" />
    <path d="M32 42 H168" stroke="#FFFFFF" stroke-width="4" stroke-opacity="0.75" />
  </g>
  {#if mood === "sleepy"}
    <text class="z z1" x="164" y="22" font-size="22" font-weight="800" fill="#14130F">z</text>
    <text class="z z2" x="178" y="4" font-size="16" font-weight="800" fill="#6B675D">z</text>
  {:else if mood === "hungry"}
    <path class="sweat" d="M152 112 Q143 128 152 134 Q161 128 152 112 Z" fill="#5B86FF" stroke="#14130F" stroke-width="2.4" stroke-linejoin="round" />
    <path d="M10 120 h10 M8 134 h14 M10 148 h10 M180 150 h10 M178 164 h14" stroke="#14130F" stroke-width="3" stroke-linecap="round" />
  {:else if mood === "cold"}
    <rect x="22" y="196" width="156" height="22" rx="9" fill="#5B86FF" stroke="#14130F" stroke-width="3" />
    <path d="M50 198 v18 M78 198 v18 M106 198 v18 M134 198 v18" stroke="#B8CCFF" stroke-width="5" />
    <path d="M150 214 l8 26 l16 -4 l-8 -24 Z" fill="#5B86FF" stroke="#14130F" stroke-width="3" stroke-linejoin="round" />
    <path d="M12 70 l10 10 M22 70 l-10 10 M17 66 v18 M176 96 l10 10 M186 96 l-10 10 M181 92 v18" stroke="#5B86FF" stroke-width="2.6" stroke-linecap="round" />
  {:else if runny}
    <path class="drip" d="M170 150 Q190 156 186 176 Q184 190 178 194 Q172 190 174 176 Q176 164 168 160 Z" fill="#FFE7B0" stroke="#14130F" stroke-width="3" stroke-linejoin="round" />
  {:else if mood === "bubbly"}
    <circle class="pop p1" cx="20" cy="40" r="7" fill="none" stroke="#14130F" stroke-width="2.4" />
    <circle class="pop p2" cx="184" cy="30" r="5" fill="none" stroke="#14130F" stroke-width="2.4" />
    <circle class="pop p3" cx="174" cy="70" r="4" fill="#D7F75B" stroke="#14130F" stroke-width="2" />
  {:else if mood === "strong"}
    <rect x="6" y="20" width="12" height="7" rx="2" fill="#FF6B3D" stroke="#14130F" stroke-width="1.6" transform="rotate(-24 12 24)" />
    <rect x="182" y="40" width="12" height="7" rx="2" fill="#5B86FF" stroke="#14130F" stroke-width="1.6" transform="rotate(30 188 44)" />
    <circle cx="14" cy="92" r="5" fill="#FFC83D" stroke="#14130F" stroke-width="1.6" />
    <circle cx="190" cy="110" r="5" fill="#34C791" stroke="#14130F" stroke-width="1.6" />
    <path class="spark" d="M182 -6 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 Z" fill="#D7F75B" stroke="#14130F" stroke-width="1.6" stroke-linejoin="round" />
    <path class="spark s2" d="M18 -8 l2.4 6 l6 2.4 l-6 2.4 l-2.4 6 l-2.4 -6 l-6 -2.4 l6 -2.4 Z" fill="#D7F75B" stroke="#14130F" stroke-width="1.6" stroke-linejoin="round" />
  {/if}
</svg>

<style>
  .kovi { display: block; overflow: visible; }
  .dough { transition: d 0.8s var(--pop); }
  .body { transform-box: view-box; }
  .bounce { animation: bounce 1.6s ease-in-out infinite; }
  .breathe { animation: breathe 3.2s ease-in-out infinite; }
  .shake { animation: shake 1.3s ease-in-out infinite; }
  .shiver { animation: shiver 0.3s linear infinite; }
  .bubble { animation: rise 2.2s ease-in-out infinite; transform-box: fill-box; }
  .bubble.d1 { animation-duration: 2.7s; animation-delay: -0.8s; }
  .bubble.d2 { animation-duration: 3.1s; animation-delay: -1.6s; }
  .blink { animation: blink 4.5s infinite; transform-origin: center; transform-box: fill-box; }
  .towel { transition: transform 0.6s var(--pop); }
  .towel.popped { transform: translate(36px, -38px) rotate(-18deg); transform-origin: 100px 42px; }
  .z { animation: fade 2.4s ease-in-out infinite; }
  .z2 { animation-delay: -1.2s; }
  .sweat { animation: drip 1.4s ease-in-out infinite; }
  .drip { animation: drip 2.6s ease-in-out infinite; }
  .pop { animation: popup 2.2s ease-out infinite; }
  .p2 { animation-delay: -0.7s; animation-duration: 1.8s; }
  .p3 { animation-delay: -1.2s; animation-duration: 2.6s; }
  .spark { animation: fade 1.2s ease-in-out infinite; }
  .s2 { animation-delay: -0.6s; }

  @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
  @keyframes breathe { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(3px); } }
  @keyframes shake {
    0%, 50%, 100% { transform: translateX(0); }
    10%, 30% { transform: translateX(-3px); }
    20%, 40% { transform: translateX(3px); }
  }
  @keyframes shiver { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-1.6px); } 75% { transform: translateX(1.6px); } }
  @keyframes rise { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
  @keyframes blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(0.1); } }
  @keyframes fade { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
  @keyframes drip { 0%, 100% { transform: translateY(-3px); } 50% { transform: translateY(5px); } }
  @keyframes popup { 0% { transform: translateY(20px); opacity: 1; } 100% { transform: translateY(-30px); opacity: 0; } }

  @media (prefers-reduced-motion: reduce) {
    .body, .bubble, .blink, .z, .sweat, .drip, .pop, .spark { animation: none; }
    .dough, .towel { transition: none; }
  }
</style>
