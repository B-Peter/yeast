<script lang="ts">
// A short burst of paper confetti in Kovi's colours.
const COLORS = ["#FF6B3D", "#5B86FF", "#FFC83D", "#34C791", "#D7F75B"];
const pieces = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i % 9) * 0.06,
  color: COLORS[i % COLORS.length],
  round: i % 3 === 0,
  spin: i % 2 ? "cw" : "ccw",
  dur: 1.4 + (i % 5) * 0.18,
}));
</script>

<div class="confetti" aria-hidden="true">
  {#each pieces as p, i (i)}
    <span
      class="{p.spin}"
      class:round={p.round}
      style:left="{p.left}%"
      style:background={p.color}
      style:animation-delay="{p.delay}s"
      style:animation-duration="{p.dur}s"
    ></span>
  {/each}
</div>

<style>
  .confetti { position: fixed; inset: 0; pointer-events: none; z-index: 60; overflow: hidden; }
  span {
    position: absolute; top: -20px; width: 10px; height: 14px; border: 1.5px solid var(--ink); border-radius: 2px;
    animation: fall 1.6s cubic-bezier(0.2, 0.6, 0.4, 1) both;
  }
  span.round { border-radius: 50%; width: 10px; height: 10px; }
  @keyframes fall {
    0% { transform: translateY(0) rotate(0); opacity: 1; }
    100% { transform: translateY(105vh) rotate(540deg); opacity: 0.9; }
  }
  .ccw { animation-name: fallccw; }
  @keyframes fallccw {
    0% { transform: translateY(0) rotate(0); opacity: 1; }
    100% { transform: translateY(105vh) rotate(-540deg); opacity: 0.9; }
  }
  @media (prefers-reduced-motion: reduce) { .confetti { display: none; } }
</style>
