import "./app.css";
import { registerSW } from "virtual:pwa-register";
import { mount } from "svelte";
import App from "./App.svelte";
import { framed } from "./frame-guard.js";
import { app } from "./state.svelte.js";
import { requestPersistence } from "./store.js";

// GitHub Pages can't send frame-ancestors, so refuse to run inside a frame.
if (!framed()) {
  registerSW({
    immediate: true,
    // iOS keeps home-screen apps suspended, so check for updates on launch
    // and whenever the app comes back to the front.
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      const check = () => {
        if (navigator.onLine) void registration.update().catch(() => {});
      };
      check();
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") check();
      });
    },
  });
  void requestPersistence();
  void app.init();
  const target = document.getElementById("app");
  if (target) mount(App, { target });
}
