<script lang="ts">
import type { Route } from "../state.svelte.js";
import Icon, { type IconName } from "./Icon.svelte";

let { active }: { active: Route } = $props();
const tabs: { id: Route; label: string; icon: IconName; href: string }[] = [
  { id: "today", label: "Today", icon: "jar", href: "#/" },
  { id: "journey", label: "Journey", icon: "journey", href: "#/journey" },
  { id: "bake", label: "Bake", icon: "bread", href: "#/bake" },
  { id: "settings", label: "Settings", icon: "settings", href: "#/settings" },
];
</script>

<nav aria-label="Main">
  {#each tabs as tab (tab.id)}
    <a href={tab.href} class:on={active === tab.id} aria-label={tab.label} aria-current={active === tab.id ? "page" : undefined}>
      <Icon name={tab.icon} size={22} />
      {#if active === tab.id}<span>{tab.label}</span>{/if}
    </a>
  {/each}
</nav>

<style>
  nav {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: calc(20px + var(--safe-bottom));
    width: min(480px, calc(100% - 40px));
    height: 64px;
    padding: 8px;
    border-radius: 32px;
    background: var(--ink);
    box-shadow: 0 14px 32px rgba(20, 19, 15, 0.3);
    display: flex;
    justify-content: space-between;
    z-index: 10;
  }
  a {
    height: 48px;
    min-width: 56px;
    padding: 0 14px;
    border-radius: 24px;
    color: rgba(255, 255, 255, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-weight: 700;
  }
  a.on { background: var(--lime); color: var(--ink); padding: 0 18px; animation: pill 0.35s var(--pop); }
  @keyframes pill { from { transform: scale(0.85); } to { transform: none; } }
  @media (prefers-reduced-motion: reduce) { a.on { animation: none; } }
</style>
