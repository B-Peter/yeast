import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import type { Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

// Strict Content Security Policy, production builds only (the dev server
// needs inline styles and a websocket for hot reload). The app talks to no
// server at all: everything stays on the phone.
function csp(): Plugin {
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self' blob:",
    "connect-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "object-src 'none'",
  ].join("; ");
  return {
    name: "csp",
    apply: "build",
    transformIndexHtml: () => [
      {
        tag: "meta",
        attrs: { "http-equiv": "Content-Security-Policy", content: policy },
        injectTo: "head-prepend",
      },
    ],
  };
}

const git = (args: string): string | null => {
  try {
    return execSync(`git ${args}`, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
};

/** major.minor from package.json, the commit count as the last part. */
function appVersion(): string {
  const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as {
    version: string;
  };
  const [major = "0", minor = "0"] = pkg.version.split(".");
  const commits = Number(git("rev-list --count HEAD"));
  return `${major}.${minor}.${Number.isFinite(commits) && commits > 0 ? commits : 0}`;
}

export default defineConfig(() => {
  return {
    // Relative base so the app works at https://<user>.github.io/<repo>/.
    base: "./",
    define: { __APP_VERSION__: JSON.stringify(appVersion()) },
    plugins: [
      svelte(),
      csp(),
      VitePWA({
        // Our own service worker (src/sw.ts) for the offline cache.
        strategies: "injectManifest",
        srcDir: "src",
        filename: "sw.ts",
        registerType: "autoUpdate",
        injectRegister: false,
        manifest: {
          name: "Kovi",
          short_name: "Kovi",
          description: "Grow a sourdough starter, one feed at a time.",
          start_url: "./",
          scope: "./",
          display: "standalone",
          background_color: "#F4F1EA",
          theme_color: "#F4F1EA",
          icons: [
            { src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
            { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          ],
        },
        injectManifest: { globPatterns: ["**/*.{js,css,html,svg,png,woff2}"] },
        devOptions: { enabled: false },
      }),
    ],
    build: {
      target: ["safari16", "chrome120", "firefox120"],
      sourcemap: false,
    },
    test: {
      include: ["test/**/*.test.ts"],
      environment: "node",
    },
  };
});
