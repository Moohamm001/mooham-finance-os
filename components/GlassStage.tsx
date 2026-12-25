"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { clsx } from "clsx";
import { drawRims } from "./internal/optics";

export type GlassScene = "daylight" | "paper" | "slate";

// Optional bounded scene. Add data-rim to a rounded control sitting on the backdrop.
export function GlassStage({ scene = "daylight", children, className }: {
  scene?: GlassScene;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const stage = canvas.parentElement!;
    const plain = matchMedia("(prefers-reduced-transparency: reduce), (forced-colors: active)");
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      if (!plain.matches) frame = requestAnimationFrame(() => drawRims(canvas, scene));
    };
    const changes = new MutationObserver(schedule);
    changes.observe(stage, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-rim"] });
    const size = new ResizeObserver(schedule);
    size.observe(stage);
    stage.querySelectorAll("[data-rim]").forEach(control => size.observe(control));
    plain.addEventListener("change", schedule);
    schedule();
    return () => {
      changes.disconnect();
      size.disconnect();
      plain.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, [scene]);
  return (
    <div className={clsx("glass-stage", className)} data-scene={scene}>
      <canvas ref={ref} aria-hidden="true" />
      {children}
    </div>
  );
}
