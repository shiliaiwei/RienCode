"use client";

import { useEffect, useRef, useState } from "react";
import { homeScene } from "@/lib/home-scene";
import type { Viewport } from "./lidar/neuron";
import { StudioHero } from "./HomeScenes";

function NeuronHero() {
  const figure = useRef<HTMLElement>(null);

  useEffect(() => {
    const host = figure.current;
    if (!host) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let canvas: HTMLCanvasElement;
    let worker: Worker | undefined;
    let update: ((size: Viewport | null) => void) | undefined;
    let visible = false;
    let disposed = false;
    let started = false;
    const active = () => visible && !document.hidden && !reduced.matches;
    const ready = () => {
      if (!disposed && active()) canvas.dataset.ready = "true";
    };

    // Older browsers can draw the same scene on the main thread. Use a
    // fresh surface if a failed worker already owns the original one.
    async function fallback() {
      worker?.terminate();
      worker = undefined;
      update = undefined;
      if (canvas.isConnected) {
        canvas.remove();
        canvas = document.createElement("canvas");
        canvas.setAttribute("aria-hidden", "true");
      }
      host?.append(canvas);
      try {
        const { animateNetwork } = await import("./lidar/neuron");
        if (disposed) return;
        update = animateNetwork(canvas, ready);
        sync();
      } catch {
        // Keep the local poster if canvas or the animation chunk is unavailable.
      }
    }

    function start() {
      started = true;
      canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      if (!canvas.transferControlToOffscreen || typeof Worker !== "function") {
        void fallback();
        return;
      }
      try {
        host?.append(canvas);
        worker = new Worker(
          new URL("./lidar/neuron.worker.ts", import.meta.url),
          { type: "module" },
        );
        worker.onmessage = ready;
        worker.onerror = () => {
          if (!disposed) void fallback();
        };
        const surface = canvas.transferControlToOffscreen();
        worker.postMessage(surface, [surface]);
        update = (size) => worker?.postMessage(size);
      } catch {
        void fallback();
      }
    }

    function sync() {
      if (disposed || !host) return;
      if (!active()) {
        if (canvas) delete canvas.dataset.ready;
        update?.(null);
        return;
      }
      if (!started) start();
      const phone = matchMedia("(max-width: 640px)").matches;
      const ratio = Math.min(
        devicePixelRatio,
        phone ? 2 : 1.5,
        1920 / host.clientWidth,
      );
      update?.({
        width: Math.round(host.clientWidth * ratio),
        height: Math.round(host.clientHeight * ratio),
        phone,
      });
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const resize = new ResizeObserver(sync);
    io.observe(host);
    resize.observe(host);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      update?.(null);
      worker?.terminate();
      canvas?.remove();
      io.disconnect();
      resize.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <figure
      ref={figure}
      className="rc-view rc-network"
      aria-label="Neuron Learn Network"
    >
      <picture>
        <source media="(max-width: 640px)" srcSet="/neuron-phone.webp" />
        <img
          src="/neuron.webp"
          alt="Signals travel across five hidden layers of a neural network above a LiDAR valley."
          fetchPriority="high"
        />
      </picture>
    </figure>
  );
}

export default function DailyHero({ initial }: { initial: boolean }) {
  const [network, setNetwork] = useState(initial);
  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      const now = Date.now();
      const scene = homeScene(now);
      setNetwork(scene.network);
      timer = window.setTimeout(refresh, scene.next - now);
    }
    refresh();
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return network ? <NeuronHero /> : <StudioHero />;
}
