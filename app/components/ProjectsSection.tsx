"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, Globe, ChevronLeft, ChevronRight } from "lucide-react";
import { projects as builtInProjects, skills, type Project } from "../data/content";
import { PROJECT_EVENT } from "../lib/actions";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";

function GithubIcon({ size = 17, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

export default function ProjectsSection({ projects = builtInProjects }: { projects?: Project[] }) {
  const [activeTag, setActiveTag] = useState("all");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const filteredProjects = activeTag === "all"
    ? projects
    : projects.filter((p) => p.filterIds.includes(activeTag));

  const sectionRef = useRef<HTMLElement>(null);
  const inViewRef = useRef(false);

  const selectTag = (id: string) => {
    setActiveTag(id);
    setCurrentIndex(0);
  };

  // Jump to a specific project (requested from the terminal / command palette)
  useEffect(() => {
    const handleShow = (e: Event) => {
      const index = projects.findIndex((p) => p.id === (e as CustomEvent<string>).detail);
      if (index < 0) return;
      setActiveTag("all");
      setCurrentIndex(index);
    };
    window.addEventListener(PROJECT_EVENT, handleShow);
    return () => window.removeEventListener(PROJECT_EVENT, handleShow);
  }, [projects]);

  // Track visibility so arrow keys only drive the carousel while it's on screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 3D tilt for the media panel
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const springTiltX = useSpring(tiltX, { stiffness: 160, damping: 18 });
  const springTiltY = useSpring(tiltY, { stiffness: 160, damping: 18 });
  const rotateX = useTransform(springTiltY, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(springTiltX, [-0.5, 0.5], [-9, 9]);

  const handleTilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    tiltX.set((e.clientX - rect.left) / rect.width - 0.5);
    tiltY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const resetTilt = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  // Auto-play interval (7 seconds)
  useEffect(() => {
    if (filteredProjects.length <= 1 || isHovered) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % filteredProjects.length);
    }, 7000);

    return () => clearInterval(timer);
  }, [filteredProjects.length, isHovered, currentIndex]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (filteredProjects.length <= 1 || !inViewRef.current) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // Don't hijack arrows while the visitor is typing or a dialog is open
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable], [role='dialog']")) return;
      if (e.key === "ArrowLeft") {
        setCurrentIndex((prev) => (prev - 1 + filteredProjects.length) % filteredProjects.length);
      } else if (e.key === "ArrowRight") {
        setCurrentIndex((prev) => (prev + 1) % filteredProjects.length);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [filteredProjects.length]);

  const handleNext = () => setCurrentIndex((prev) => (prev + 1) % filteredProjects.length);
  const handlePrev = () => setCurrentIndex((prev) => (prev - 1 + filteredProjects.length) % filteredProjects.length);

  const activeProject = filteredProjects[currentIndex];

  // Extra screenshots for the active project (uploaded from /admin)
  const [shot, setShot] = useState({ id: "", index: 0 });
  const gallery = activeProject?.gallery ?? [];
  const shotIndex = shot.id === activeProject?.id ? shot.index : 0;
  const activeImage = gallery[shotIndex] ?? activeProject?.image;

  return (
    <motion.section
      ref={sectionRef}
      id="projects"
      initial={{ opacity: 0, scale: 0.95, filter: "blur(24px)" }}
      whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      className="w-full min-h-[100svh] flex flex-col justify-center py-10 lg:py-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8"
    >
      {/* ─── Section Header ─── */}
      <div className="mb-10 w-full">
        <h2 className="text-3xl md:text-5xl font-semibold text-ink tracking-[-0.03em]">
          Featured Work
        </h2>
      </div>

      {/* ─── Skill Tags ─── */}
      <div className="flex flex-wrap items-center gap-2.5 mb-12">
        {skills.map(({ label, id }) => {
          const isActive = activeTag === id;
          return (
            <button
              key={id}
              onClick={() => selectTag(id)}
              aria-pressed={isActive}
              className={`
                relative px-6 py-3 rounded-full text-[13px] font-medium tracking-wide
                border transition-all duration-500 ease-out cursor-pointer
                ${
                  isActive
                    ? "bg-accent/10 border-accent/30 text-accent scale-105"
                    : "bg-ink/[0.03] border-ink/[0.07] text-ink/60 hover:bg-ink/[0.06] hover:border-ink/15 hover:text-ink/80"
                }
              `}
            >
              <span className="relative pointer-events-none">{label}</span>
            </button>
          );
        })}
      </div>

      {/* ─── The Showcase Container ─── */}
      {filteredProjects.length > 0 ? (
        <div 
          className="relative w-full rounded-[2.5rem] overflow-hidden border border-ink/10 bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04),0_24px_48px_-24px_rgb(0_0_0/0.25)]"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >

          <div className="relative min-h-[70vh] flex flex-col lg:flex-row">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.id}
                initial={{ opacity: 0, scale: 0.98, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.02, filter: "blur(10px)" }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                drag={filteredProjects.length > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                dragSnapToOrigin
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80 || info.velocity.x < -500) handleNext();
                  else if (info.offset.x > 80 || info.velocity.x > 500) handlePrev();
                }}
                className="absolute inset-0 flex flex-col lg:flex-row w-full h-full touch-pan-y"
              >
                {/* LEFT SIDE: Media */}
                <div
                  onPointerMove={handleTilt}
                  onPointerLeave={resetTilt}
                  style={{ perspective: 1200 }}
                  className="relative w-full lg:w-[55%] h-[40vh] lg:h-full bg-ink/[0.04] border-b lg:border-b-0 lg:border-r border-ink/10 overflow-hidden flex items-center justify-center"
                >
                  {/* Blurred background copy for dynamic sizing padding */}
                  {activeImage && !activeProject.video && (
                    <Image 
                      src={activeImage} 
                      alt="" 
                      fill 
                      sizes="(min-width: 1024px) 55vw, 100vw"
                      className="object-cover opacity-30 blur-2xl scale-110 pointer-events-none" 
                    />
                  )}

                  <motion.div
                    style={{ rotateX, rotateY }}
                    className="absolute inset-0 z-10 will-change-transform"
                  >
                  {activeProject.video ? (
                    <video
                      src={activeProject.video}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="relative z-10 w-full h-full object-contain p-4 drop-shadow-2xl"
                    />
                  ) : (
                    <Image
                      src={activeImage}
                      alt={activeProject.title}
                      fill
                      sizes="(min-width: 1024px) 55vw, 100vw"
                      draggable={false}
                      className="relative z-10 object-contain p-6 md:p-12 drop-shadow-2xl select-none"
                    />
                  )}
                  </motion.div>

                  {gallery.length > 1 && (
                    <div
                      className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2 rounded-full bg-surface/90 border border-ink/10 p-1.5"
                      onPointerDown={(e) => e.stopPropagation()}
                    >
                      {gallery.map((src, i) => (
                        <button
                          key={src}
                          type="button"
                          aria-label={`Screenshot ${i + 1} of ${gallery.length}`}
                          aria-pressed={i === shotIndex}
                          onClick={() => setShot({ id: activeProject.id, index: i })}
                          className={`relative h-8 w-12 overflow-hidden rounded-md border transition-colors cursor-pointer ${
                            i === shotIndex ? "border-accent" : "border-ink/15 opacity-70 hover:opacity-100"
                          }`}
                        >
                          <Image src={src} alt="" fill sizes="48px" className="object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* RIGHT SIDE: Content */}
                <div className="relative w-full lg:w-[45%] h-full flex flex-col justify-center p-8 md:p-12 lg:p-16">
                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {activeProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1.5 rounded-full bg-accent/10 text-[11px] font-semibold text-accent tracking-wider uppercase"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h3 className="text-3xl md:text-4xl lg:text-5xl font-medium text-ink tracking-tight mb-6 leading-tight">
                    {activeProject.title}
                  </h3>
                  
                  <p className="text-[15px] md:text-[17px] text-ink/70 leading-relaxed font-light mb-10">
                    {activeProject.description}
                  </p>

                  {/* External Links */}
                  <div className="flex flex-wrap gap-4 mt-auto lg:mt-0 relative z-20">
                    {activeProject.liveUrl && (
                      <a 
                        href={activeProject.liveUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="group flex items-center gap-3 px-6 py-3.5 rounded-full bg-ink text-canvas transition-all duration-300 hover:scale-105 font-medium text-[14px]"
                      >
                        <Globe size={18} />
                        Visit Live Site
                        <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                      </a>
                    )}
                    
                    {activeProject.githubUrl && (
                      <a 
                        href={activeProject.githubUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="group flex items-center gap-3 px-6 py-3.5 rounded-full bg-ink/10 text-ink border border-ink/20 transition-all duration-300 hover:bg-ink/20 hover:scale-105 font-medium text-[14px]"
                      >
                        <GithubIcon size={18} />
                        Source Code
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Controls Overlay */}
          {filteredProjects.length > 1 && (
            <>
              {/* Left/Right Buttons */}
              <button 
                onClick={handlePrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-30 flex items-center justify-center w-12 h-12 rounded-full bg-surface/90 border border-ink/15 text-ink/80 hover:text-ink hover:border-ink/30 transition-all duration-300 hover:scale-110"
                aria-label="Previous Project"
              >
                <ChevronLeft size={24} />
              </button>
              <button 
                onClick={handleNext}
                className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-30 flex items-center justify-center w-12 h-12 rounded-full bg-surface/90 border border-ink/15 text-ink/80 hover:text-ink hover:border-ink/30 transition-all duration-300 hover:scale-110"
                aria-label="Next Project"
              >
                <ChevronRight size={24} />
              </button>

              {/* Counter */}
              <div className="absolute top-5 right-6 z-30 text-[12px] tabular-nums tracking-[0.12em] text-ink/60 pointer-events-none">
                {String(currentIndex + 1).padStart(2, "0")}
                {" / "}
                {String(filteredProjects.length).padStart(2, "0")}
              </div>

              {/* Progress Dots */}
              <div className="absolute bottom-6 left-0 right-0 z-30 flex justify-center gap-2">
                {filteredProjects.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`
                      relative h-1.5 rounded-full overflow-hidden transition-all duration-500 cursor-pointer
                      ${idx === currentIndex ? "w-10 bg-ink/25" : "w-2 bg-ink/30 hover:bg-ink/50"}
                    `}
                    aria-label={`Go to project ${idx + 1}`}
                    aria-current={idx === currentIndex ? "true" : undefined}
                  >
                    {idx === currentIndex && (
                      <span
                        key={`${activeProject.id}-${isHovered}`}
                        className={`absolute inset-0 rounded-full bg-accent ${
                          isHovered ? "" : "dot-progress"
                        }`}
                      />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-center w-full h-[40vh] rounded-[2.5rem] border border-dashed border-ink/20 bg-ink/[0.02]">
          <p className="text-sm font-medium tracking-wider text-ink/60 uppercase">No projects match this filter.</p>
        </div>
      )}
    </motion.section>
  );
}
