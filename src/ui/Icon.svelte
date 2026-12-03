<script lang="ts" module>
export const PATHS = {
  back: "M15 5l-7 7 7 7",
  arrow: "M5 12h14M13 6l6 6-6 6",
  check: "M5 12l4 4 10-10",
  jar: "M8 3h8M9 3v3.5C6.6 7.6 5 9.6 5 12v6a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-6c0-2.4-1.6-4.4-4-5.5V3M8 14h8",
  journey: "M4 19c4 0 4-7 8-7s4-6 8-6M4 19h.01M12 12h.01M20 6h.01",
  bread: "M4 12a5 5 0 0 1 3-8h10a5 5 0 0 1 3 8v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM9 9l1 2M13 8l1 2",
  settings:
    "M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M6 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  bowl: "M4 11h16M6 11v2a6 6 0 0 0 12 0v-2M9 4c0 2 2 2 2 4M14 4c0 2 2 2 2 4",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0",
  camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  towel: "M4 5h16v14H4zM9 5v14M15 5v14M4 12h16",
  flour: "M7 3h10l-1 4H8zM8 7l-2 13h12L16 7M10 12h4",
  water: "M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z",
  scale: "M4 20h16l-2-9H6zM12 11V6M9 6h6M10 15h4",
  thermo: "M12 3v11M9 14a3 3 0 1 0 6 0a3 3 0 0 0-1.5-2.6V5a1.5 1.5 0 0 0-3 0v6.4A3 3 0 0 0 9 14",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  help: "M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01",
  bubbles:
    "M8 18a3 3 0 1 0 0-6a3 3 0 0 0 0 6M15 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8M17 20a2 2 0 1 0 0-4a2 2 0 0 0 0 4",
  moon: "M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z",
  home: "M4 11l8-7 8 7v9H4zM10 20v-5h4v5",
  heart: "M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z",
  up: "M12 20V4M6 10l6-6 6 6",
  hourglass: "M7 3h10M7 21h10M8 3c0 5 8 7 8 9s-8 4-8 9M16 3c0 5-8 7-8 9s8 4 8 9",
  fridge: "M5 3h14v18H5zM5 10h14M8 6v2M8 13v3",
  play: "M8 5l11 7-11 7z",
  close: "M6 6l12 12M18 6L6 18",
} as const;
export type IconName = keyof typeof PATHS;
</script>

<script lang="ts">
let { name, size = 20, stroke = 2.2 }: { name: IconName; size?: number; stroke?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 24 24" fill={name === "play" ? "currentColor" : "none"} stroke="currentColor"
  stroke-width={stroke} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
