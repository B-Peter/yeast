<script lang="ts">
import Icon from "../ui/Icon.svelte";
import Kovi from "../ui/Kovi.svelte";
</script>

<main class="screen no-tabs welcome">
  <div class="stage">
    <div class="sun"></div>
    <div class="sun inner"></div>
    <div class="kovi"><Kovi mood="happy" size={160} /></div>
    <span class="float f1 orange"><Icon name="flour" size={32} /></span>
    <span class="float f2 blue"><Icon name="water" size={26} /></span>
    <span class="float f3 green"><Icon name="bread" size={26} /></span>
    <span class="float f4 hi display">Hi! I'm Kovi</span>
  </div>
  <h1 class="hero title">Let's grow a starter together.</h1>
  <p class="lead big">Kovi is your sourdough starter. Feed it twice a day for about a week, and it will bake you a loaf.</p>
  <div class="chips">
    <span class="chip orange">8 days</span>
    <span class="chip blue">16 feeds</span>
    <span class="chip yellow">1 loaf</span>
  </div>
  <div class="actions">
    <a class="btn" href="#/ready">Start <Icon name="arrow" /></a>
    <span class="small muted credit">Recipe based on Hóvége's starter guide</span>
  </div>
</main>

<style>
  .welcome { display: flex; flex-direction: column; align-items: center; text-align: center; }
  .stage { position: relative; width: 320px; height: 280px; margin-top: 8px; display: flex; align-items: center; justify-content: center; }
  .sun { position: absolute; left: 50px; top: 20px; width: 220px; height: 220px; border-radius: 50%; background: var(--yellow); border: 3px solid var(--ink); animation: pop 0.6s var(--pop) both; }
  .sun.inner { left: 74px; top: 44px; width: 172px; height: 172px; background: var(--sun); border: none; animation-delay: 0.08s; }
  .kovi { position: relative; margin-top: -14px; animation: pop 0.6s var(--pop) 0.15s both; }
  .float { position: absolute; display: flex; align-items: center; justify-content: center; border: 3px solid var(--ink); animation: floaty 3.2s ease-in-out infinite; }
  .f1 { left: 0; top: 44px; width: 66px; height: 66px; border-radius: 22px; --r: -10deg; }
  .f2 { right: 4px; top: 22px; width: 58px; height: 58px; border-radius: 50%; color: var(--white); --r: 12deg; animation-delay: -1s; }
  .f3 { left: 14px; bottom: 16px; width: 56px; height: 56px; border-radius: 18px; --r: 8deg; animation-delay: -2s; }
  .f4 { right: 8px; bottom: 30px; padding: 8px 12px; border-radius: 16px; background: var(--lime); font-size: 15px; --r: -6deg; animation-delay: -0.5s; }
  .orange { background: var(--orange); }
  .blue { background: var(--blue); }
  .green { background: var(--green); }
  .big { font-size: 16px; line-height: 23px; margin: 14px 8px 0; }
  .title { font-size: 38px; line-height: 40px; }
  .chips { display: flex; gap: 8px; margin-top: 18px; }
  .actions { align-items: center; }
  .credit { text-align: center; }
  @keyframes pop { from { transform: scale(0.6); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes floaty {
    0%, 100% { transform: translateY(0) rotate(var(--r)); }
    50% { transform: translateY(-8px) rotate(var(--r)); }
  }
  @media (prefers-reduced-motion: reduce) {
    .sun, .kovi, .float { animation: none; }
    .float { transform: rotate(var(--r)); }
  }
</style>
