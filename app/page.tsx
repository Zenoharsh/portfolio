import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import AboutSection from "./components/AboutSection";
import ExperienceSection from "./components/ExperienceSection";
import ProjectsSection from "./components/ProjectsSection";
import ResumeSection from "./components/ResumeSection";
import ContactSection from "./components/ContactSection";
import AnimatedSection from "./components/AnimatedSection";
import CommandPalette from "./components/CommandPalette";
import { projects as builtInProjects } from "./data/content";
import { fetchDbProjects, mergeProjects } from "./lib/projects-db";

export default async function Home() {
  // Projects added from /admin, merged with the built-in list
  const projects = mergeProjects(builtInProjects, await fetchDbProjects());

  return (
    <main className="flex min-h-screen bg-transparent overflow-x-hidden pt-20">
      {/* ─── Content Area ─── */}
      <div className="flex-1 flex flex-col min-w-0 px-6 lg:px-12 xl:px-20 py-6 overflow-y-auto relative z-10">
        {/* Floating Top Navbar */}
        <Navbar />
        <CommandPalette />

        {/* Content container */}
        <div className="flex-1 w-full max-w-[1400px] mx-auto">
          <HeroSection projects={projects} />
          
          <AnimatedSection delay={0.1}>
            <AboutSection />
          </AnimatedSection>
          
          <AnimatedSection delay={0.1}>
            <ExperienceSection />
          </AnimatedSection>
          
          <ProjectsSection projects={projects} />
          
          <AnimatedSection delay={0.1}>
            <ResumeSection />
          </AnimatedSection>
          
          <AnimatedSection delay={0.1}>
            <ContactSection />
          </AnimatedSection>
        </div>

        {/* Footer */}
        <footer className="w-full max-w-[1400px] mx-auto py-8 mt-12 border-t border-ink/[0.04]">
          <div className="flex flex-wrap items-center justify-between gap-4 text-[11px] text-ink/55 tracking-wide uppercase font-medium">
            <span>© 2026 Harsh Raj</span>
            <a href="#hero" className="hover:text-ink transition-colors">Back to top ↑</a>
          </div>
        </footer>
      </div>
    </main>
  );
}
