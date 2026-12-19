"use client";

import { useState } from "react";
import { Mail, ArrowUpRight, CheckCircle2, AlertCircle } from "lucide-react";
import Image from "next/image";
import { getSupabase } from "../lib/supabase";

export default function ContactSection() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");
    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    // 1. Email notification (Web3Forms)
    const sendEmail = async () => {
      const body = new FormData(form);
      body.append("access_key", "71d5db85-a3c7-415d-a99d-836ae6243572");
      body.append("subject", "New Contact from Portfolio");
      const res = await fetch("https://api.web3forms.com/submit", { method: "POST", body });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Email failed");
    };

    // 2. Saved to the admin inbox (Supabase), when configured
    const saveToInbox = async () => {
      const supabase = getSupabase();
      if (!supabase) throw new Error("Inbox not configured");
      const { error } = await supabase.from("messages").insert({ name, email, message });
      if (error) throw error;
    };

    // Succeeds if either channel delivered the message
    const results = await Promise.allSettled([sendEmail(), saveToInbox()]);
    const delivered = results.some((r) => r.status === "fulfilled");
    setStatus(delivered ? "success" : "error");
    if (delivered) form.reset();
    setTimeout(() => setStatus("idle"), 5000);
  };
  return (
    <section id="contact" className="py-24 relative z-10 max-w-4xl mx-auto px-6">
      <div className="mb-16 text-center">
        <h2 className="text-3xl md:text-5xl font-semibold text-ink tracking-[-0.03em]">
          Get in Touch
        </h2>
        <p className="text-ink/75 mt-6 max-w-lg mx-auto">
          Open to full-time AI, backend and ML engineering roles and internships, starting now. On-site anywhere in India, including Bengaluru, or remote.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 relative overflow-hidden">

        {/* Left: Contact Info */}
        <div className="flex flex-col justify-center space-y-8 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 shrink-0 rounded-full overflow-hidden border border-ink/20 shadow-lg relative">
              <Image src="/pfp.jpg" alt="Harsh Raj" fill sizes="56px" className="object-cover" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-ink mb-1">Let&apos;s Connect</h3>
              <p className="text-ink/75 text-xs">
                I&apos;m always open to discussing system architecture, generative AI, or new engineering challenges.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <a href="mailto:harsh.dev4u@gmail.com" className="flex items-center gap-4 text-ink/75 hover:text-ink transition-colors group">
              <div className="p-3 rounded-full bg-ink/5 group-hover:bg-ink/10 transition-colors">
                <Mail size={20} />
              </div>
              <span className="font-medium">harsh.dev4u@gmail.com</span>
            </a>
            <a href="https://www.linkedin.com/in/harsh-raj-422b801a9/" target="_blank" rel="noreferrer" className="flex items-center gap-4 text-ink/75 hover:text-ink transition-colors group">
              <div className="p-3 rounded-full bg-ink/5 group-hover:bg-ink/10 transition-colors">
                <ArrowUpRight size={20} />
              </div>
              <span className="font-medium">LinkedIn Profile</span>
            </a>
            <a href="https://github.com/Zenoharsh" target="_blank" rel="noreferrer" className="flex items-center gap-4 text-ink/75 hover:text-ink transition-colors group">
              <div className="p-3 rounded-full bg-ink/5 group-hover:bg-ink/10 transition-colors">
                <ArrowUpRight size={20} />
              </div>
              <span className="font-medium">GitHub @Zenoharsh</span>
            </a>
          </div>
        </div>

        {/* Right: Simple Form UI */}
        <form className="space-y-4 relative z-10" onSubmit={handleSubmit}>
          <div>
            <input
              type="text"
              name="name"
              required
              placeholder="Your Name"
              className="w-full bg-ink/5 border border-ink/10 rounded-xl px-5 py-4 text-ink placeholder:text-ink/50 focus:outline-none focus:border-ink/30 transition-colors"
            />
          </div>
          <div>
            <input
              type="email"
              name="email"
              required
              placeholder="Your Email"
              className="w-full bg-ink/5 border border-ink/10 rounded-xl px-5 py-4 text-ink placeholder:text-ink/50 focus:outline-none focus:border-ink/30 transition-colors"
            />
          </div>
          <div>
            <textarea
              name="message"
              required
              placeholder="Your Message"
              rows={4}
              className="w-full bg-ink/5 border border-ink/10 rounded-xl px-5 py-4 text-ink placeholder:text-ink/50 focus:outline-none focus:border-ink/30 transition-colors resize-none"
            ></textarea>
          </div>

          <button
            disabled={status === "submitting"}
            className="w-full flex items-center justify-center gap-2 bg-ink text-canvas font-semibold py-4 rounded-xl hover:bg-ink/85 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {status === "idle" && "Send Message"}
            {status === "submitting" && "Sending..."}
            {status === "success" && (
              <>
                <CheckCircle2 size={20} className="text-accent" />
                Sent Successfully!
              </>
            )}
            {status === "error" && (
              <>
                <AlertCircle size={20} className="text-red-500" />
                Failed to send
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
