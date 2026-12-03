import type { IconName } from "./Icon.svelte";

/** How each badge looks as a sticker. */
export const BADGE_ART: Record<string, { icon: IconName; bg: string; round: boolean }> = {
  "first-feed": { icon: "bowl", bg: "#FFC83D", round: true },
  "first-bubbles": { icon: "bubbles", bg: "#B8CCFF", round: false },
  "night-owl": { icon: "moon", bg: "#5B86FF", round: true },
  cosy: { icon: "home", bg: "#FF6B3D", round: false },
  rescue: { icon: "heart", bg: "#FFE4D9", round: true },
  doubled: { icon: "up", bg: "#34C791", round: false },
  patience: { icon: "hourglass", bg: "#D7F75B", round: true },
  "first-loaf": { icon: "bread", bg: "#FFE49A", round: false },
  "bakers-month": { icon: "fridge", bg: "#E8F8F0", round: true },
};
