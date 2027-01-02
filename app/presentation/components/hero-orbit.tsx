import { useEffect, useRef, useState } from "react";
import type { AnimationItem } from "lottie-web";
import { useReducedMotion } from "@mantine/hooks";

export function HeroOrbit() {
  const host = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion(true) || paused;
  useEffect(() => {
    const sync = () => setPaused(document.documentElement.hasAttribute("data-sk-motion"));
    sync();
    window.addEventListener("sk-motion", sync);
    return () => window.removeEventListener("sk-motion", sync);
  }, []);

  useEffect(() => {
    const container = host.current;
    if (!container || reduced || !window.IntersectionObserver) return;
    const controller = new AbortController();
    const { signal } = controller;
    let player: AnimationItem | undefined;
    let visible = false;
    let ready = false;
    const sync = () => {
      if (!ready) return;
      if (visible && !document.hidden) player?.play();
      else player?.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(container);
    document.addEventListener("visibilitychange", sync);
    void Promise.all([
      import("lottie-web/build/player/lottie_light"),
      fetch("/samku-orbit.json", { signal }).then((response) => {
        if (!response.ok) throw new Error("Orbit unavailable");
        return response.json();
      }),
    ])
      .then(([{ default: lottie }, animationData]) => {
        if (signal.aborted) return;
        player = lottie.loadAnimation({
          container,
          animationData,
          renderer: "svg",
          loop: true,
          autoplay: false,
        });
        player.addEventListener("DOMLoaded", () => {
          if (signal.aborted) return;
          ready = true;
          container.dataset.ready = "true";
          sync();
        });
      })
      .catch(() => {
        // Keep the static CSS decoration if the player or asset is unavailable.
        player?.destroy();
      });
    return () => {
      controller.abort();
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      player?.destroy();
      delete container.dataset.ready;
    };
  }, [reduced]);

  return <div ref={host} className="sam-orbit" aria-hidden />;
}
