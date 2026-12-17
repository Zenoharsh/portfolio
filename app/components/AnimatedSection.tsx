"use client";

import { motion } from "framer-motion";

export default function AnimatedSection({
  children,
  id,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  id?: string;
  className?: string;
  delay?: number;
}) {
  // Feed the cursor position to the CSS spotlight (see .spotlight in globals.css)
  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.section
      id={id}
      onPointerMove={handlePointerMove}
      initial={{ opacity: 0, y: 40, filter: "blur(12px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      className={`spotlight relative w-full rounded-[2.5rem] real-glass border border-ink/10 p-8 md:p-12 lg:p-16 mb-16 overflow-hidden ${className}`}
    >
      <div className="relative z-10">{children}</div>
    </motion.section>
  );
}
