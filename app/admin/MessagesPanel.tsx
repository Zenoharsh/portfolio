"use client";

import { useCallback, useEffect, useState } from "react";
import { Mail, RefreshCw, Trash2 } from "lucide-react";
import { getSupabase, type MessageRow } from "../lib/supabase";
import { Button } from "./ui";

const fmt = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export default function MessagesPanel({ onUnreadChange }: { onUnreadChange: (n: number) => void }) {
  const supabase = getSupabase()!;
  const [messages, setMessages] = useState<MessageRow[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchRows = useCallback(
    () =>
      supabase
        .from("messages")
        .select("*")
        .order("created_at", { ascending: false }),
    [supabase],
  );

  const apply = useCallback(
    ({ data, error }: { data: unknown; error: { message: string } | null }) => {
      if (error) return setError(error.message);
      setError("");
      setMessages(data as MessageRow[]);
    },
    [],
  );

  const load = useCallback(async () => apply(await fetchRows()), [apply, fetchRows]);

  useEffect(() => {
    fetchRows().then(apply);
  }, [fetchRows, apply]);

  useEffect(() => {
    onUnreadChange(messages?.filter((m) => !m.read).length ?? 0);
  }, [messages, onUnreadChange]);

  const setRead = async (m: MessageRow, read: boolean) => {
    setMessages((list) => list?.map((x) => (x.id === m.id ? { ...x, read } : x)) ?? null);
    const { error } = await supabase.from("messages").update({ read }).eq("id", m.id);
    if (error) {
      setError(error.message);
      load();
    }
  };

  const remove = async (m: MessageRow) => {
    if (!confirm(`Delete the message from ${m.name}?`)) return;
    const { error } = await supabase.from("messages").delete().eq("id", m.id);
    if (error) return setError(error.message);
    setMessages((list) => list?.filter((x) => x.id !== m.id) ?? null);
  };

  const toggle = (m: MessageRow) => {
    const opening = openId !== m.id;
    setOpenId(opening ? m.id : null);
    if (opening && !m.read) setRead(m, true);
  };

  return (
    <section aria-label="Messages">
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-ink/60">
          Messages sent from the contact form. They&apos;re also emailed to you.
        </p>
        <Button variant="ghost" onClick={load}>
          <RefreshCw size={14} /> Refresh
        </Button>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-[13px] text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {messages === null ? (
        <p className="mt-8 text-[14px] text-ink/60">Loading…</p>
      ) : messages.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-ink/15 p-10 text-center">
          <p className="text-[14px] text-ink/70">No messages yet.</p>
          <p className="mt-1 text-[13px] text-ink/55">New ones from the contact form appear here.</p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-ink/10 rounded-xl border border-ink/10 bg-surface">
          {messages.map((m) => {
            const open = openId === m.id;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => toggle(m)}
                  aria-expanded={open}
                  className="flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-ink/[0.03] transition-colors cursor-pointer"
                >
                  <span
                    aria-label={m.read ? "Read" : "Unread"}
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${m.read ? "bg-transparent" : "bg-accent"}`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className={`text-[14px] ${m.read ? "text-ink/80" : "font-semibold text-ink"}`}>
                        {m.name}
                        <span className="ml-2 font-normal text-ink/55">{m.email}</span>
                      </span>
                      <span className="text-[12px] text-ink/55 tabular-nums">
                        {fmt.format(new Date(m.created_at))}
                      </span>
                    </span>
                    {!open && (
                      <span className="mt-0.5 block truncate text-[13px] text-ink/60">{m.message}</span>
                    )}
                  </span>
                </button>
                {open && (
                  <div className="px-4 pb-4 pl-9">
                    <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-ink/85">{m.message}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <a
                        href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message on harshbuilds.xyz")}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-ink px-3.5 h-9 text-[13px] font-medium text-canvas hover:bg-ink/85 transition-colors"
                      >
                        <Mail size={14} /> Reply
                      </a>
                      <Button variant="secondary" onClick={() => setRead(m, !m.read)}>
                        Mark as {m.read ? "unread" : "read"}
                      </Button>
                      <Button variant="danger" onClick={() => remove(m)}>
                        <Trash2 size={14} /> Delete
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
