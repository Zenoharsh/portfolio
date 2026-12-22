export interface Project {
  id: string;
  title: string;
  description: string;
  image: string; // Fallback or main image
  gallery?: string[]; // Extra screenshots (first is the cover)
  video?: string; // Optional video URL (.mp4, .webm)
  tags: string[];
  filterIds: string[]; // Maps to skill tag ids
  href: string; // Main card click link
  githubUrl?: string; // Optional GitHub repo link
  liveUrl?: string; // Optional Live demo link
}

export const skills = [
  { label: "All", id: "all" },
  { label: "AI & ML", id: "aiml" },
  { label: "Full-Stack", id: "fullstack" },
  { label: "Freelance", id: "freelance" },
  { label: "Open Source", id: "opensource" },
  { label: "Hackathons", id: "hackathon" },
  { label: "Research", id: "research" },
];

export const projects: Project[] = [
  // ─── PROJECTS WITH SCREENSHOTS (PRIORITIZED) ───
  {
    id: "edge-vlm-paper",
    title: "Edge VLM: 4-bit Mixture-of-LoRA Experts (IEEE IITCEE 2027)",
    description: "First-author paper, accepted at IEEE IITCEE 2027. Distilled Qwen2-VL-2B into sequence-routed Mixture-of-LoRA experts on a 4-bit base: it scored 79.6 vs 76.8 for the full-precision model on a chart, document and spatial reasoning test (p = 0.01, 3 seeds), with most of the gain on spatial questions, and cut peak GPU memory 55% (4.2 to 1.9 GB). A 4-bit NF4 version runs on a 4 GB GTX 1650 laptop GPU at 2.0 GB peak, where the original does not fit. Compared NF4, HQQ and MoPEQ quantisation with paired-bootstrap significance tests.",
    image: "/moe-lora.webp",
    tags: ["PyTorch", "LoRA", "Quantisation", "Distillation"],
    filterIds: ["research", "aiml"],
    href: "https://github.com/Zenoharsh/BTP/blob/main/paper/paper_camera_ready.pdf",
    githubUrl: "https://github.com/Zenoharsh/BTP",
  },
  {
    id: "vehicle-app",
    title: "Fleet Management App for an Indian Army Battalion",
    description: "Freelance build for the 15th Battalion, Brigade of the Guards. Digitised records for a 500+ vehicle fleet into one offline-first Electron, Node.js and SQLite app covering 9 record types, from daily parade to maintenance and CEME logs. Shipped upgrades through v2.1.0 with zero data loss using a self-migrating schema with user-added columns, plus off-grid backup and restore.",
    image: "/vehicle.png",
    tags: ["Electron", "Node.js", "SQLite"],
    filterIds: ["fullstack", "freelance"],
    href: "https://github.com/Zenoharsh/vehicle-app",
    githubUrl: "https://github.com/Zenoharsh/vehicle-app",
  },
  {
    id: "dtf-rag",
    title: "Automated AI RAG Agent",
    description: "Deployed an automated AI RAG agent on an Ubuntu VPS using FastAPI and Ollama. Shipped it to production for labour researchers in 3 weeks, serving Gemma2-2B behind Uvicorn, PM2 and an Nginx reverse proxy, and raised the website's performance score from 74 to 85.",
    image: "/dtf.png",
    tags: ["FastAPI", "Ollama", "PHP", "Ubuntu"],
    filterIds: ["aiml", "fullstack"],
    href: "https://dtforg.in",
    githubUrl: "https://github.com/Zenoharsh/Dtf_rag",
    liveUrl: "https://dtforg.in",
  },
  {
    id: "iemo",
    title: "IEMO(Intelligent Email Management Opus)",
    description: "Automated intelligent email organization by developing a context-aware AI agent utilizing Gemini LLM and LangChain to parse and structure complex inbox data streams.",
    image: "/iemo.png",
    tags: ["ReactJS", "LangChain", "GCP", "Supabase"],
    filterIds: ["aiml", "fullstack"],
    href: "https://github.com/Zenoharsh/IEMO",
    githubUrl: "https://github.com/Zenoharsh/IEMO",
  },
  {
    id: "brain",
    title: "BRAIN Platform",
    description: "Developed a comprehensive full-stack freelance platform architecture, focusing on highly optimized UI/UX design patterns and scalable backend routing.",
    image: "/brain.png",
    tags: ["Full-Stack", "UI/UX", "Freelance"],
    filterIds: ["fullstack", "freelance"],
    href: "https://brainfoundation.in",
    githubUrl: "https://github.com/Zenoharsh/BRAIN",
    liveUrl: "https://brainfoundation.in",
  },
  {
    id: "moksha-ocr",
    title: "Moksha OCR Entry System",
    description: "Co-built the ID verification and entry system for Moksha 2026, NSUT's cultural fest with around 20k footfall. Students upload their college ID at registration, an OCR pipeline verifies it and emails a QR pass, and entry is a single scan at the gate. Runs on FastAPI with Cloud SQL, Redis and self-hosted models on a Google Cloud VM.",
    image: "/moksha-ocr.png",
    tags: ["OCR", "FastAPI", "GCP", "Redis"],
    filterIds: ["aiml", "fullstack"],
    href: "https://github.com/ujjwaltwri/moksha_ocr",
    githubUrl: "https://github.com/ujjwaltwri/moksha_ocr",
  },
  {
    id: "rla",
    title: "Red Lantern Analytica — Website Redesign",
    description: "Client redesign of the WordPress-based Red Lantern Analytica site as a fast Next.js front end. Content still comes from the existing WordPress backend, with media served through the new site, a refreshed brand identity and smooth scroll-reveal animations.",
    image: "/rla.webp",
    tags: ["Next.js", "Headless WordPress", "TypeScript"],
    filterIds: ["fullstack", "freelance"],
    href: "https://redlanternanalytica-delta.vercel.app",
    githubUrl: "https://github.com/Zenoharsh/RLA",
    liveUrl: "https://redlanternanalytica-delta.vercel.app",
  },
  {
    id: "drishti",
    title: "Drishti (ET Hackathon Finalist)",
    description: "Economic Times AI Hackathon finalist. A supply-chain digital twin that scores disruption risk on 3 oil chokepoints for 3 Indian refineries and ranks 4 replacement crude sources, built with Gemini, FastAPI, Supabase (pgvector) and Next.js with MapLibre.",
    image: "/drishti.png",
    tags: ["Gemini", "FastAPI", "pgvector", "Next.js"],
    filterIds: ["aiml", "hackathon"],
    href: "https://github.com/Zenoharsh/drishti",
    githubUrl: "https://github.com/Zenoharsh/drishti",
  },
  {
    id: "adobe-addon",
    title: "Adobe Express RAG Add-on",
    description: "Top 10 Finalist at Adobe Hackathon. Built a RAG-based add-on for Adobe Express to automate and summarize complex workflows at scale.",
    image: "/adobe-addon.png",
    tags: ["RAG", "LLM", "React"],
    filterIds: ["aiml", "hackathon"],
    href: "https://github.com/Zenoharsh/adobe_addon",
    githubUrl: "https://github.com/Zenoharsh/adobe_addon",
  },

  // ─── BACKEND / RESEARCH PROJECTS (ABSTRACT THUMBNAILS) ───
  {
    id: "sportify",
    title: "Sportify ML Engine",
    description: "Deployed a full-stack AI platform integrating a core machine learning model with a robust FastAPI backend routing system and React-Native frontend. Achieved an 89% accuracy rate in sports video analysis using TensorFlow (MoveNet).",
    image: "/premium_abstract_4_1788374816695.jpg",
    tags: ["TensorFlow", "FastAPI", "React Native"],
    filterIds: ["aiml", "fullstack"],
    href: "https://github.com/Zenoharsh/Lexiconauts",
    githubUrl: "https://github.com/Zenoharsh/Lexiconauts",
  },
  {
    id: "openenv",
    title: "OpenEnv SOC Analyst Simulator",
    description: "An OpenEnv SIEM environment that grades LLM incident-response agents on 3 tasks (threat triage, a false-positive trap and a multi-step kill chain), with a score that decays from 0.99 to 0.10 over 2 to 10 steps. Deployed with FastAPI and Docker on Hugging Face.",
    image: "/premium_abstract_1_1788374772599.jpg",
    tags: ["Python", "FastAPI", "Docker"],
    filterIds: ["aiml"],
    href: "https://github.com/Zenoharsh/Meta_openenv",
    githubUrl: "https://github.com/Zenoharsh/Meta_openenv",
  },
  {
    id: "fairlens",
    title: "Fairlens",
    description: "Hackathon project co-built with Ujjwal: an open-source bias detection and fairness evaluation framework for machine learning models.",
    image: "/premium_abstract_1_1788374772599.jpg",
    tags: ["AI / ML", "Python", "Data Science"],
    filterIds: ["aiml", "hackathon"],
    href: "https://github.com/Zenoharsh/fairlens",
    githubUrl: "https://github.com/Zenoharsh/fairlens",
  },
  {
    id: "testcraft",
    title: "TestCraft API Agent",
    description: "Merged PR #180 to an LLM agent that writes API tests (77 stars): a FolderStructureGenerator that gives the model a token-efficient file tree of the codebase, with include/exclude rules and depth limits, shipped with unit tests.",
    image: "/premium_abstract_3_1788374801672.jpg",
    tags: ["Open Source", "API Testing", "Automation"],
    filterIds: ["opensource"],
    href: "https://github.com/TestCraft-App/api-automation-agent/pull/180",
    githubUrl: "https://github.com/TestCraft-App/api-automation-agent",
  },
  {
    id: "markey",
    title: "Markey: AI Market-Research Agent",
    description: "Writes market-research reports with either a local Ollama model or the Claude API behind one structured-output interface, so the two are interchangeable. FastAPI, ChromaDB and React, guarded by pytest and GitHub Actions CI on every PR.",
    image: "/premium_abstract_3_1788374801672.jpg",
    tags: ["FastAPI", "ChromaDB", "LLM", "React"],
    filterIds: ["aiml", "fullstack"],
    href: "https://github.com/Zenoharsh/Markey",
    githubUrl: "https://github.com/Zenoharsh/Markey",
  }
];

// ─── Shared profile data (used by sections, terminal and command palette) ───
export const profile = {
  name: "Harsh Raj",
  email: "harsh.dev4u@gmail.com",
  location: "Delhi, India",
  socials: [
    { label: "GitHub", href: "https://github.com/Zenoharsh" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/harsh-raj-422b801a9/" },
    { label: "LeetCode", href: "https://leetcode.com/u/zenoharsh/" },
  ],
  resumes: [
    { label: "Software Engineer", href: "/Harsh_Raj_SWE.pdf" },
    { label: "AI / ML Engineer", href: "/Harsh_Raj_AIML.pdf" },
    { label: "Full-Stack Developer", href: "/Harsh_Raj_FullStack.pdf" },
  ],
};

export const sections = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "resume", label: "Resume" },
  { id: "contact", label: "Contact" },
];

export const techStack: Record<string, { name: string; color: string }[]> = {
  "Languages": [
    { name: "Python", color: "#4B8BBE" },
    { name: "C++", color: "#659AD2" },
    { name: "JavaScript/TypeScript", color: "#3178C6" },
    { name: "SQL", color: "#5084AB" },
    { name: "PHP", color: "#777BB4" },
  ],
  "Cloud & DevOps": [
    { name: "Docker", color: "#2496ED" },
    { name: "CI/CD", color: "#FFFFFF" },
    { name: "GCP", color: "#4285F4" },
    { name: "AWS", color: "#FF9900" },
    { name: "Linux (Ubuntu)", color: "#E95420" },
    { name: "Nginx", color: "#00B345" },
  ],
  "Frameworks/Libraries": [
    { name: "ReactJS", color: "#61DAFB" },
    { name: "Node.js", color: "#43BA43" },
    { name: "FastAPI", color: "#009688" },
    { name: "ExpressJS", color: "#FFFFFF" },
    { name: "TensorFlow", color: "#FF6F00" },
    { name: "MediaPipe", color: "#00BCD4" },
  ],
  "Databases": [
    { name: "PostgreSQL", color: "#4182B8" },
    { name: "Supabase", color: "#3ECF8E" },
    { name: "MongoDB", color: "#52BA53" },
    { name: "SQLite3", color: "#0487CA" },
    { name: "Vector DBs (pgvector)", color: "#00EA64" },
  ],
};

export const experiences = [
  {
    role: "First Author, Research Paper",
    company: "IEEE IITCEE 2027",
    location: "Bengaluru, India",
    date: "Accepted Dec 2026",
    description:
      "4-bit Mixture-of-LoRA experts for vision-language models on edge GPUs, with Saurav Kumar, Rumeshi Mittal and Prof. Vicky Suri (NSUT). Beat the full-precision Qwen2-VL-2B on a chart, document and spatial reasoning test while using 55% less GPU memory. Presenting 21-22 Jan 2027.",
  },
  {
    role: "Freelance Software Developer",
    company: "15th Battalion, Brigade of the Guards (Indian Army)",
    location: "Delhi, India",
    date: "Jan 2026 - Aug 2026",
    description:
      "Built and maintained an offline-first fleet app for 500+ vehicles across 9 record types, shipping upgrades through v2.1.0 with zero data loss. Runs fully offline or over a secure LAN.",
  },
  {
    role: "Finalist",
    company: "Economic Times AI Hackathon",
    location: "Remote",
    date: "Jul 2026",
    description:
      "Built Drishti, a supply-chain digital twin that scores disruption risk on oil chokepoints for Indian refineries and ranks replacement crude sources.",
  },
  {
    role: "Top 10 Finalist",
    company: "Adobe Express Add-on Hackathon",
    location: "Remote",
    date: "Feb 2026",
    description:
      "Built a RAG-based add-on for Adobe Express that brings generative AI into design and content workflows.",
  },
  {
    role: "Web Development & Gen-AI Intern",
    company: "Dattopant Thengadi Foundation",
    location: "Delhi, India",
    date: "May 2024 - Jul 2025",
    description:
      "Launched a production RAG chatbot for labour researchers in 3 weeks, from zero production-LLM experience, on an Ubuntu VPS with FastAPI, Ollama and Nginx. Raised the website's performance score from 74 to 85.",
  },
  {
    role: "Co-Founder",
    company: "HASI Patna",
    location: "Patna, India",
    date: "2020 - Present",
    description:
      "During COVID-19, helped 200+ people reach hospital beds and oxygen by coordinating 500+ students, teachers and parents to verify and route leads.",
  },
];
