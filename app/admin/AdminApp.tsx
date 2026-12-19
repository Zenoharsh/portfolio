"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import { ArrowUpRight, FolderKanban, Inbox, LogOut } from "lucide-react";
import { getSupabase } from "../lib/supabase";
import { Button, Field, inputClass } from "./ui";
import ProjectsPanel from "./ProjectsPanel";
import MessagesPanel from "./MessagesPanel";

type Status = "loading" | "signed-out" | "not-admin" | "admin";

export default function AdminApp() {
  const supabase = getSupabase();
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    if (!supabase) return;
    const check = async (s: Session | null) => {
      setSession(s);
      if (!s) return setStatus("signed-out");
      const { data } = await supabase.rpc("is_admin");
      setStatus(data === true ? "admin" : "not-admin");
    };
    supabase.auth.getSession().then(({ data }) => check(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") check(s);
      else setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, [supabase]);

  if (!supabase) {
    return (
      <Centered>
        <h1 className="text-xl font-semibold">Supabase isn&apos;t connected</h1>
        <p className="mt-2 text-[14px] text-ink/70">
          Set <code className="font-mono text-[13px]">NEXT_PUBLIC_SUPABASE_URL</code> and the publishable
          (anon) key in the environment, then redeploy.
        </p>
      </Centered>
    );
  }

  if (status === "loading") {
    return (
      <Centered>
        <p className="text-[14px] text-ink/60">Loading…</p>
      </Centered>
    );
  }

  if (status === "signed-out") return <SignIn />;

  if (status === "not-admin") {
    return (
      <Centered>
        <h1 className="text-xl font-semibold">No admin access</h1>
        <p className="mt-2 text-[14px] text-ink/70">
          {session?.user.email} is signed in but isn&apos;t in the admins table.
        </p>
        <Button variant="secondary" className="mt-6" onClick={() => supabase.auth.signOut()}>
          Sign out
        </Button>
      </Centered>
    );
  }

  return <Dashboard email={session?.user.email ?? ""} onSignOut={() => supabase.auth.signOut()} />;
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}

function SignIn() {
  const supabase = getSupabase()!;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setBusy(false);
  };

  return (
    <Centered>
      <form onSubmit={submit} className="rounded-2xl border border-ink/10 bg-surface p-7">
        <h1 className="text-xl font-semibold tracking-tight">Admin sign in</h1>
        <p className="mt-1 text-[13px] text-ink/60">Projects and messages for the portfolio.</p>
        <div className="mt-6 flex flex-col gap-4">
          <Field label="Email">
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </Field>
          {error && (
            <p role="alert" className="text-[13px] text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy} className="h-10 mt-1">
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </div>
      </form>
    </Centered>
  );
}

function Dashboard({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const [tab, setTab] = useState<"projects" | "messages">("projects");
  const [unread, setUnread] = useState(0);

  const tabs = [
    { id: "projects" as const, label: "Projects", icon: FolderKanban },
    { id: "messages" as const, label: "Messages", icon: Inbox, count: unread },
  ];

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 md:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">Portfolio admin</h1>
          <p className="mt-0.5 text-[13px] text-ink/60">Signed in as {email}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 h-9 text-[13px] font-medium text-ink/70 hover:text-ink hover:bg-ink/5 transition-colors"
          >
            View site <ArrowUpRight size={14} />
          </Link>
          <Button variant="secondary" onClick={onSignOut}>
            <LogOut size={14} /> Sign out
          </Button>
        </div>
      </header>

      <nav role="tablist" className="mt-8 flex gap-1 border-b border-ink/10">
        {tabs.map(({ id, label, icon: Icon, count }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`relative -mb-px inline-flex items-center gap-2 px-3.5 py-2.5 text-[14px] font-medium border-b-2 transition-colors cursor-pointer ${
              tab === id ? "border-accent text-ink" : "border-transparent text-ink/60 hover:text-ink"
            }`}
          >
            <Icon size={15} />
            {label}
            {!!count && (
              <span className="rounded-full bg-accent px-1.5 text-[11px] font-semibold text-accent-ink tabular-nums">
                {count}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-6">
        {/* Both stay mounted so the unread count is known from the start */}
        <div hidden={tab !== "projects"}>
          <ProjectsPanel />
        </div>
        <div hidden={tab !== "messages"}>
          <MessagesPanel onUnreadChange={setUnread} />
        </div>
      </div>
    </div>
  );
}
