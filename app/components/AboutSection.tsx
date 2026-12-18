"use client";

import { motion } from "framer-motion";

import { techStack as skills } from "../data/content";

export default function AboutSection() {
  return (
    <section id="about" className="py-24 relative z-10 max-w-6xl mx-auto px-6">
      <div className="mb-16">
        <h2 className="text-3xl md:text-5xl font-semibold text-ink tracking-[-0.03em]">
          About Me
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20">
        {/* Left Column: Bio */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-6 text-ink/75 text-sm md:text-base leading-relaxed"
        >
          <p>
            Hi, I’m <strong className="text-ink">Harsh Raj</strong>, an AI and backend engineer. I like making models and systems work under real constraints: small GPUs, no internet, one server.
          </p>
          <p>
            I am a dual-degree student, pursuing a <strong className="text-ink">B.Tech at Netaji Subhas University of Technology (NSUT)</strong> and a <strong className="text-ink">BS at IIT Madras</strong>. My B.Tech project became a first-author paper at IEEE IITCEE 2027, on running vision-language models on edge GPUs.
          </p>
          <p>
            I’ve built an offline fleet app for an Indian Army battalion, shipped a production RAG chatbot at the Dattopant Thengadi Foundation, reached the top 10 at Adobe’s add-on hackathon and the finals of the Economic Times AI Hackathon. I also co-founded HASI Patna, which helped 200+ people reach hospital beds and oxygen during COVID-19.
          </p>
          
          <div className="pt-4 grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-ink/10 flex flex-col gap-1">
              <span className="text-ink/60 text-xs uppercase tracking-wider font-semibold">Location</span>
              <span className="text-ink">India</span>
            </div>
            <a href="mailto:harsh.dev4u@gmail.com" className="p-4 rounded-2xl border border-ink/10 flex flex-col gap-1 min-w-0 transition-colors hover:border-accent/50">
              <span className="text-ink/60 text-xs uppercase tracking-wider font-semibold">Email</span>
              <span className="text-ink truncate">harsh.dev4u@gmail.com</span>
            </a>
          </div>
        </motion.div>

        {/* Right Column: Tech Stack */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h3 className="text-xl font-semibold text-ink mb-6">Tech Stack</h3>
          
          <div className="space-y-8">
            {Object.entries(skills).map(([category, items]) => (
              <div key={category}>
                <h4 className="text-xs font-semibold text-ink/60 uppercase tracking-widest mb-3">
                  {category}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <div
                      key={skill.name}
                      className="skill-chip px-3 py-1.5 rounded-md text-xs font-medium border border-ink/10 bg-ink/[0.03] text-ink/80 cursor-default"
                    >
                      {skill.name}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
