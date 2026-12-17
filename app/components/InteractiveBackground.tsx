"use client";

import { useEffect, useRef } from "react";

// --- Spatial Hash Grid for O(1) Neighbor Lookups ---
class SpatialHashGrid {
  cellSize: number;
  cols: number;
  rows: number;
  cells: Map<number, Particle[]>;

  constructor(width: number, height: number, cellSize: number) {
    this.cellSize = cellSize;
    this.cols = Math.ceil(width / cellSize) + 1;
    this.rows = Math.ceil(height / cellSize) + 1;
    this.cells = new Map();
  }

  clear() {
    this.cells.clear();
  }

  private _hash(x: number, y: number) {
    const col = Math.floor(x / this.cellSize);
    const row = Math.floor(y / this.cellSize);
    return row * this.cols + col;
  }

  insert(particle: Particle) {
    const key = this._hash(particle.x, particle.y);
    if (!this.cells.has(key)) {
      this.cells.set(key, []);
    }
    this.cells.get(key)!.push(particle);
  }

  getNearby(x: number, y: number): Particle[] {
    const col = Math.floor(x / this.cellSize);
    const row = Math.floor(y / this.cellSize);
    const nearby: Particle[] = [];

    // Check center + 8 surrounding cells
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        const key = (row + i) * this.cols + (col + j);
        const cell = this.cells.get(key);
        if (cell) {
          for (let k = 0; k < cell.length; k++) {
             nearby.push(cell[k]);
          }
        }
      }
    }
    return nearby;
  }
}

// --- Particle ---
class Particle {
  x: number;
  y: number;
  size: number;
  density: number;
  colorIndex: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.x = Math.random() * canvasWidth;
    this.y = Math.random() * canvasHeight;
    this.size = (Math.random() * 1.5 + 0.3) * 0.8; // Reduced size
    this.density = Math.random() * 20 + 1;
    this.colorIndex = Math.floor(Math.random() * 2);

    this.baseVx = (Math.random() - 0.5) * 0.5;
    this.baseVy = (Math.random() - 0.5) * 0.5;
    this.vx = this.baseVx;
    this.vy = this.baseVy;
  }

  /** Outward impulse from a click/tap shockwave. */
  blast(x: number, y: number, radius: number, strength: number) {
    const dx = this.x - x;
    const dy = this.y - y;
    const distSq = dx * dx + dy * dy;
    if (distSq > radius * radius || distSq === 0) return;
    const distance = Math.sqrt(distSq);
    const force = (1 - distance / radius) * strength;
    this.vx += (dx / distance) * force;
    this.vy += (dy / distance) * force;
  }

  update(mouse: { x: number; y: number }, grid: SpatialHashGrid, canvasWidth: number, canvasHeight: number) {
    // 1. Mouse Interaction (Attraction)
    const dx = mouse.x - this.x;
    const dy = mouse.y - this.y;
    // Math optimization: use squared distance
    const distSq = dx * dx + dy * dy;
    const maxDistSq = 400 * 400; // 400px radius squared

    if (distSq < maxDistSq) {
      // Only calculate Math.sqrt if we are inside the attraction radius!
      const distance = Math.sqrt(distSq); 
      const force = (400 - distance) / 400;
      const dirX = dx / distance;
      const dirY = dy / distance;
      
      this.vx += dirX * force * (this.density * 0.02);
      this.vy += dirY * force * (this.density * 0.02);
    } else {
      this.vx += (this.baseVx - this.vx) * 0.05;
      this.vy += (this.baseVy - this.vy) * 0.05;
    }

    // 2. Particle Repulsion (O(1) lookup via grid)
    const neighbors = grid.getNearby(this.x, this.y);
    for (let i = 0; i < neighbors.length; i++) {
      const neighbor = neighbors[i];
      if (neighbor === this) continue;

      const ndx = this.x - neighbor.x;
      const ndy = this.y - neighbor.y;
      const ndistSq = ndx * ndx + ndy * ndy;
      const repulsionRadius = 15;
      const repRadSq = repulsionRadius * repulsionRadius;

      if (ndistSq < repRadSq && ndistSq > 0) {
        // Fast approximation to avoid Math.sqrt for tiny repulsions
        const force = (repRadSq - ndistSq) / repRadSq;
        this.vx += ndx * force * 0.01;
        this.vy += ndy * force * 0.01;
      }
    }

    // Brownian motion & Friction
    this.vx += (Math.random() - 0.5) * 0.1;
    this.vy += (Math.random() - 0.5) * 0.1;
    this.vx *= 0.92;
    this.vy *= 0.92;

    this.x += this.vx;
    this.y += this.vy;

    // Wrap around screen
    if (this.x < -10) this.x = canvasWidth + 10;
    if (this.x > canvasWidth + 10) this.x = -10;
    if (this.y < -10) this.y = canvasHeight + 10;
    if (this.y > canvasHeight + 10) this.y = -10;
  }

  // Rendering optimization: Draw using pre-rendered canvas instead of ctx.arc
  draw(ctx: CanvasRenderingContext2D, colorCanvases: HTMLCanvasElement[]) {
    const sourceCanvas = colorCanvases[this.colorIndex];
    const scale = this.size / 2;
    // ctx.drawImage is heavily hardware accelerated
    ctx.drawImage(sourceCanvas, this.x - 4 * scale, this.y - 4 * scale, 8 * scale, 8 * scale);
  }
}

// --- Pre-render helper ---
function createParticleCanvas(color: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 8;
  canvas.height = 8;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.beginPath();
    ctx.arc(4, 4, 3, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  return canvas;
}

const LINK_RADIUS = 190; // cursor → particle constellation lines
const NEIGHBOR_LINK = 62; // particle ↔ particle lines near the cursor
const BLAST_RADIUS = 320;

interface Ripple {
  x: number;
  y: number;
  age: number; // 0 → 1
}

export default function InteractiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Particle colour comes from the theme (--particle / --particle-alpha in globals.css)
    let tone = "0.5 0 0";
    let toneAlpha = 0.3;
    let isDark = true;
    let colorCanvases: HTMLCanvasElement[] = [];
    const readTheme = () => {
      const styles = getComputedStyle(document.documentElement);
      tone = styles.getPropertyValue("--particle").trim() || tone;
      toneAlpha = parseFloat(styles.getPropertyValue("--particle-alpha")) || toneAlpha;
      isDark = document.documentElement.dataset.theme === "dark";
      const dot = createParticleCanvas(`oklch(${tone} / ${Math.min(1, toneAlpha * 2.2)})`);
      const faint = createParticleCanvas(`oklch(${tone} / ${Math.min(1, toneAlpha * 1.4)})`);
      colorCanvases = [dot, faint];
    };
    const stroke = (alpha: number) => `oklch(${tone} / ${alpha * toneAlpha * 3})`;
    readTheme();

    let animationFrameId = 0;
    let particlesArray: Particle[] = [];
    let grid: SpatialHashGrid;
    let ripples: Ripple[] = [];
    let pointerActive = false;

    const mouse = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    };

    const initSystem = () => {
      particlesArray = [];
      grid = new SpatialHashGrid(canvas.width, canvas.height, 50);

      const numberOfParticles = Math.floor(Math.min(window.innerWidth / 2, 800) * 0.275);
      for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle(canvas.width, canvas.height));
      }
    };

    const handleResize = () => {
      // Mobile browsers fire resize when the URL bar collapses; only rebuild on width changes.
      const widthChanged = canvas.width !== window.innerWidth;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (widthChanged || particlesArray.length === 0) initSystem();
      if (reduceMotion) drawFrame();
    };

    const drawLinks = () => {
      if (!pointerActive) return;
      const near: Particle[] = [];
      const radiusSq = LINK_RADIUS * LINK_RADIUS;

      ctx.lineWidth = 1;
      for (let i = 0; i < particlesArray.length; i++) {
        const p = particlesArray[i];
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > radiusSq) continue;
        near.push(p);

        const alpha = (1 - Math.sqrt(distSq) / LINK_RADIUS) * 0.28;
        ctx.strokeStyle = stroke(alpha);
        ctx.beginPath();
        ctx.moveTo(mouse.x, mouse.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }

      // Link neighbours inside the cursor's field to form a small web
      const neighborSq = NEIGHBOR_LINK * NEIGHBOR_LINK;
      for (let i = 0; i < near.length; i++) {
        for (let j = i + 1; j < near.length; j++) {
          const dx = near[i].x - near[j].x;
          const dy = near[i].y - near[j].y;
          const distSq = dx * dx + dy * dy;
          if (distSq > neighborSq) continue;
          const alpha = (1 - distSq / neighborSq) * 0.22;
          ctx.strokeStyle = stroke(alpha);
          ctx.beginPath();
          ctx.moveTo(near[i].x, near[i].y);
          ctx.lineTo(near[j].x, near[j].y);
          ctx.stroke();
        }
      }
    };

    const drawRipples = () => {
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.age += 0.022;
        if (r.age >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        const eased = 1 - Math.pow(1 - r.age, 3);
        ctx.strokeStyle = stroke((1 - r.age) * 0.45);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, eased * BLAST_RADIUS, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = isDark ? "screen" : "source-over";

      grid.clear();
      for (let i = 0; i < particlesArray.length; i++) {
        grid.insert(particlesArray[i]);
      }

      for (let i = 0; i < particlesArray.length; i++) {
        if (!reduceMotion) {
          particlesArray[i].update(mouse, grid, canvas.width, canvas.height);
        }
        particlesArray[i].draw(ctx, colorCanvases);
      }

      drawLinks();
      drawRipples();
    };

    const animate = () => {
      drawFrame();
      animationFrameId = requestAnimationFrame(animate);
    };

    const handlePointerMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      pointerActive = true;
    };

    const handlePointerDown = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      // Don't fire a shockwave while the visitor is using a control
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, [data-no-blast]")) return;
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].blast(e.clientX, e.clientY, BLAST_RADIUS, 14);
      }
      ripples.push({ x: e.clientX, y: e.clientY, age: 0 });
    };

    const handlePointerLeave = () => {
      pointerActive = false;
    };

    const themeObserver = new MutationObserver(() => {
      readTheme();
      if (reduceMotion) drawFrame();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    window.addEventListener("resize", handleResize);
    handleResize();

    if (!reduceMotion) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerdown", handlePointerDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", handlePointerLeave);
      animate();
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
      cancelAnimationFrame(animationFrameId);
      themeObserver.disconnect();
      ripples = [];
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[-2] overflow-hidden bg-canvas pointer-events-none">
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
    </div>
  );
}
