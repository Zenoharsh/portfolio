"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { projects as builtInProjects, type Project } from "../data/content";
import { showProject } from "../lib/actions";

const AUTO_SPEED = 3.2; // degrees per second
const VISIBLE_ARC = 80; // cards beyond this angle fade out
const TILT = 7; // degrees: look slightly down onto the ring

function buildRing(projects: Project[]) {
  // Only projects with a real screenshot go on the ribbon.
  const shots = projects.filter((p) => !p.image.includes("premium_abstract"));
  const n = Math.max(1, shots.length);
  // Cards around the full ring: a whole number of laps so neighbours never repeat early
  const slots = n * Math.max(3, Math.round(36 / n));
  const cards = shots.length
    ? Array.from({ length: slots }, (_, i) => ({
        slot: i,
        project: shots[i % n],
        primary: i < n, // only the first lap is focusable / announced
      }))
    : [];
  return { SHOTS: shots, STEP: 360 / slots, cards };
}

const norm = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

export default function ProjectRibbon({ projects = builtInProjects }: { projects?: Project[] }) {
  const { SHOTS, STEP, cards } = useMemo(() => buildRing(projects), [projects]);
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [radius, setRadius] = useState(0);
  const [front, setFront] = useState(0);

  const state = useRef({
    angle: 0,
    velocity: 0,
    dragging: false,
    moved: 0,
    lastX: 0,
    hovered: false,
    target: null as number | null,
  });

  // Ring radius follows the stage width
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      const card = Math.max(112, Math.min(w * 0.105, 172));
      setRadius(card / (((STEP * Math.PI) / 180) * 0.88));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [STEP]);

  // Animation loop: auto-spin, drag inertia, focus easing; writes styles directly.
  useEffect(() => {
    if (!radius) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = state.current;
    let raf = 0;
    let last = performance.now();
    let lastFront = -1;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (s.target !== null) {
        const diff = norm(s.target - s.angle);
        s.angle += diff * Math.min(1, dt * 8);
        if (Math.abs(diff) < 0.05) s.target = null;
      } else if (!s.dragging) {
        s.angle += s.velocity;
        s.velocity *= Math.pow(0.04, dt); // inertia decay
        if (Math.abs(s.velocity) < 0.01) s.velocity = 0;
        if (!reduce && !s.hovered && s.velocity === 0) s.angle -= AUTO_SPEED * dt;
      }

      // Focusing a card can scroll the clipped stage; keep it pinned.
      const stage = stageRef.current;
      if (stage && (stage.scrollLeft || stage.scrollTop)) {
        stage.scrollLeft = 0;
        stage.scrollTop = 0;
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `rotateX(${-TILT}deg) translateZ(${radius}px) rotateY(${s.angle}deg)`;
      }

      let best = 0;
      let bestAbs = 999;
      cards.forEach((c, i) => {
        const el = cardRefs.current[i];
        if (!el) return;
        const a = norm(s.angle - c.slot * STEP);
        const abs = Math.abs(a);
        const fade = abs > VISIBLE_ARC ? 0 : Math.min(1, (VISIBLE_ARC - abs) / 14);
        el.style.opacity = String(fade);
        el.style.pointerEvents = fade === 0 ? "none" : "auto";
        if (abs < bestAbs) {
          bestAbs = abs;
          best = i;
        }
      });
      const f = best % SHOTS.length;
      if (f !== lastFront) {
        lastFront = f;
        setFront(f);
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [radius, SHOTS, STEP, cards]);

  const onPointerDown = (e: React.PointerEvent) => {
    const s = state.current;
    s.dragging = true;
    s.moved = 0;
    s.lastX = e.clientX;
    s.velocity = 0;
    s.target = null;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = state.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX;
    s.lastX = e.clientX;
    s.moved += Math.abs(dx);
    if (s.moved > 4 && !(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    const deg = dx * 0.12;
    s.angle += deg;
    s.velocity = deg;
  };
  const endDrag = () => {
    state.current.dragging = false;
  };

  const bringToFront = (slot: number) => {
    const s = state.current;
    s.velocity = 0;
    s.target = s.angle + norm(slot * STEP - s.angle);
  };

  const cardW = radius ? Math.round(radius * ((STEP * Math.PI) / 180) * 0.88) : 0;
  const cardH = Math.round(cardW * 0.68);
  const current = SHOTS[front];

  if (!current) return null;

  return (
    <div className="w-full select-none">
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Selected projects. Drag to spin, or tab through and press Enter to open."
        className="relative w-full overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
        style={{
          height: cardH ? cardH * 2.5 : 260,
          perspective: radius ? `${radius * 0.78}px` : undefined,
          perspectiveOrigin: "50% 40%",
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") state.current.hovered = true;
        }}
        onPointerLeave={() => {
          state.current.hovered = false;
          endDrag();
        }}
      >
        <div
          ref={ringRef}
          className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]"
          style={{ width: 0, height: 0 }}
        >
          {radius > 0 &&
            cards.map((c, i) => (
              <button
                key={c.slot}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                type="button"
                tabIndex={c.primary ? 0 : -1}
                aria-hidden={c.primary ? undefined : true}
                aria-label={c.primary ? `Open project: ${c.project.title}` : undefined}
                onFocus={() => c.primary && bringToFront(c.slot)}
                onClick={(e) => {
                  // A pointer click after a drag is not a click (keyboard clicks have detail 0)
                  if (e.detail !== 0 && state.current.moved > 6) return;
                  showProject(c.project.id);
                }}
                className="group absolute overflow-hidden rounded-xl border border-ink/10 bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.06),0_18px_36px_-18px_rgb(0_0_0/0.45)] [backface-visibility:hidden] outline-offset-4 cursor-pointer"
                style={{
                  width: cardW,
                  height: cardH,
                  marginLeft: -cardW / 2,
                  marginTop: -cardH / 2,
                  transform: `rotateY(${-c.slot * STEP}deg) translateZ(${-radius}px)`,
                }}
              >
                <Image
                  src={c.project.image}
                  alt=""
                  fill
                  draggable={false}
                  sizes={`${Math.max(cardW, 200)}px`}
                  className="object-cover object-top pointer-events-none transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </button>
            ))}
        </div>
      </div>

      {/* Caption for the card nearest the front */}
      <div className="mt-2 flex justify-center">
        <button
          type="button"
          onClick={() => showProject(current.id)}
          className="group inline-flex items-center gap-2 text-sm text-ink/60 hover:text-ink transition-colors cursor-pointer"
          aria-live="polite"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          <span className="truncate max-w-[70vw]">{current.title}</span>
          <ArrowUpRight
            size={14}
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </button>
      </div>
    </div>
  );
}
