"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, X } from "lucide-react";
import { getSupabase, SCREENSHOT_BUCKET, type ProjectRow } from "../lib/supabase";
import { skills } from "../data/content";
import { Button, Field, inputClass } from "./ui";

const CATEGORIES = skills.filter((s) => s.id !== "all");
const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);

const storagePath = (url: string) => url.split(`/${SCREENSHOT_BUCKET}/`)[1];

type Form = {
  title: string;
  slug: string;
  description: string;
  tags: string;
  filter_ids: string[];
  href: string;
  github_url: string;
  live_url: string;
  sort_order: number;
  published: boolean;
};

export default function ProjectEditor({
  initial,
  nextOrder,
  onClose,
}: {
  initial: ProjectRow | null;
  nextOrder: number;
  onClose: (saved: boolean) => void;
}) {
  const supabase = getSupabase()!;
  const [form, setForm] = useState<Form>({
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    description: initial?.description ?? "",
    tags: initial?.tags.join(", ") ?? "",
    filter_ids: initial?.filter_ids ?? [],
    href: initial?.href ?? "",
    github_url: initial?.github_url ?? "",
    live_url: initial?.live_url ?? "",
    sort_order: initial?.sort_order ?? nextOrder,
    published: initial?.published ?? true,
  });
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [uploading, setUploading] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const uploadedHere = useRef<string[]>([]); // cleaned up if the edit is cancelled
  const fileInput = useRef<HTMLInputElement>(null);

  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const upload = async (files: FileList | File[]) => {
    setError("");
    const list = Array.from(files);
    const bad = list.find((f) => !TYPES.includes(f.type) || f.size > MAX_BYTES);
    if (bad) {
      setError(`${bad.name}: use PNG, JPG, WebP, GIF or AVIF under 10 MB.`);
      return;
    }
    const folder = slugify(form.slug || form.title) || "untitled";
    setUploading((n) => n + list.length);
    await Promise.all(
      list.map(async (file) => {
        const ext = file.name.split(".").pop()?.toLowerCase() || "png";
        const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error } = await supabase.storage
          .from(SCREENSHOT_BUCKET)
          .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
        if (error) {
          setError(`${file.name}: ${error.message}`);
        } else {
          const url = supabase.storage.from(SCREENSHOT_BUCKET).getPublicUrl(path).data.publicUrl;
          uploadedHere.current.push(url);
          setImages((imgs) => [...imgs, url]);
        }
        setUploading((n) => n - 1);
      }),
    );
  };

  const move = (i: number, dir: -1 | 1) =>
    setImages((imgs) => {
      const j = i + dir;
      if (j < 0 || j >= imgs.length) return imgs;
      const next = [...imgs];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const cancel = async () => {
    const paths = uploadedHere.current.map(storagePath).filter(Boolean);
    if (paths.length) await supabase.storage.from(SCREENSHOT_BUCKET).remove(paths);
    onClose(false);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const slug = slugify(form.slug || form.title);
    if (!slug) return setError("Give the project a title.");
    setSaving(true);
    const record = {
      title: form.title.trim(),
      slug,
      description: form.description.trim(),
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      filter_ids: form.filter_ids,
      href: form.href.trim() || null,
      github_url: form.github_url.trim() || null,
      live_url: form.live_url.trim() || null,
      images,
      sort_order: Number(form.sort_order) || 0,
      published: form.published,
    };
    const { error } = initial
      ? await supabase.from("projects").update(record).eq("id", initial.id)
      : await supabase.from("projects").insert(record);
    setSaving(false);
    if (error) {
      setError(
        error.code === "23505" ? `Another project already uses the slug "${slug}".` : error.message,
      );
      return;
    }
    // Screenshots removed from a saved project are deleted from storage
    const removed = (initial?.images ?? []).filter((u) => !images.includes(u));
    const paths = removed.map(storagePath).filter(Boolean);
    if (paths.length) await supabase.storage.from(SCREENSHOT_BUCKET).remove(paths);
    onClose(true);
  };

  return (
    <form onSubmit={save} className="pb-16">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{initial ? `Edit “${initial.title}”` : "New project"}</h2>
        <Button variant="ghost" onClick={cancel}>
          Cancel
        </Button>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <Field label="Title">
            <input
              required
              value={form.title}
              onChange={(e) => {
                set("title", e.target.value);
                if (!slugTouched) set("slug", slugify(e.target.value));
              }}
              className={inputClass}
            />
          </Field>
          <Field label="Slug" hint="Used in links and to match a built-in project you want to replace.">
            <input
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value);
              }}
              onBlur={() => set("slug", slugify(form.slug))}
              className={`${inputClass} font-mono text-[13px]`}
            />
          </Field>
          <Field label="Description">
            <textarea
              rows={6}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              className={`${inputClass} resize-y leading-relaxed`}
            />
          </Field>
          <Field label="Tags" hint="Comma separated, e.g. Next.js, Supabase, Tailwind">
            <input value={form.tags} onChange={(e) => set("tags", e.target.value)} className={inputClass} />
          </Field>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 text-[13px] font-medium text-ink/80">Filters</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => {
                const on = form.filter_ids.includes(c.id);
                return (
                  <label
                    key={c.id}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] transition-colors ${
                      on ? "border-accent bg-accent/10 text-ink" : "border-ink/15 text-ink/70 hover:border-ink/30"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={on}
                      onChange={() =>
                        set(
                          "filter_ids",
                          on ? form.filter_ids.filter((x) => x !== c.id) : [...form.filter_ids, c.id],
                        )
                      }
                    />
                    {c.label}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <p className="mb-1.5 text-[13px] font-medium text-ink/80">Screenshots</p>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                if (e.dataTransfer.files.length) upload(e.dataTransfer.files);
              }}
              className={`rounded-xl border border-dashed p-4 transition-colors ${
                dragOver ? "border-accent bg-accent/5" : "border-ink/20"
              }`}
            >
              {images.length > 0 && (
                <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {images.map((src, i) => (
                    <li key={src} className="group relative overflow-hidden rounded-lg border border-ink/10 bg-ink/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`Screenshot ${i + 1}`} className="aspect-[16/10] w-full object-cover" />
                      {i === 0 && (
                        <span className="absolute left-1.5 top-1.5 rounded bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-canvas">
                          Cover
                        </span>
                      )}
                      <div className="absolute inset-x-0 bottom-0 flex justify-between bg-canvas/85 p-1">
                        <span className="flex">
                          <IconBtn label="Move left" disabled={i === 0} onClick={() => move(i, -1)}>
                            <ArrowLeft size={13} />
                          </IconBtn>
                          <IconBtn label="Move right" disabled={i === images.length - 1} onClick={() => move(i, 1)}>
                            <ArrowRight size={13} />
                          </IconBtn>
                        </span>
                        <IconBtn label="Remove screenshot" onClick={() => setImages((imgs) => imgs.filter((x) => x !== src))}>
                          <X size={13} />
                        </IconBtn>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex flex-col items-center gap-2 py-4 text-center">
                {uploading > 0 ? (
                  <p className="inline-flex items-center gap-2 text-[13px] text-ink/70">
                    <Loader2 size={15} className="animate-spin" /> Uploading {uploading}…
                  </p>
                ) : (
                  <>
                    <ImagePlus size={22} className="text-ink/50" />
                    <p className="text-[13px] text-ink/70">Drop screenshots here, or</p>
                  </>
                )}
                <Button variant="secondary" onClick={() => fileInput.current?.click()}>
                  Choose files
                </Button>
                <p className="text-[12px] text-ink/55">PNG, JPG, WebP, GIF or AVIF, up to 10 MB. The first is the cover.</p>
                <input
                  ref={fileInput}
                  type="file"
                  accept={TYPES.join(",")}
                  multiple
                  hidden
                  onChange={(e) => {
                    if (e.target.files?.length) upload(e.target.files);
                    e.target.value = "";
                  }}
                />
              </div>
            </div>
          </div>

          <Field label="Live site URL">
            <input type="url" value={form.live_url} onChange={(e) => set("live_url", e.target.value)} placeholder="https://" className={inputClass} />
          </Field>
          <Field label="GitHub URL">
            <input type="url" value={form.github_url} onChange={(e) => set("github_url", e.target.value)} placeholder="https://github.com/…" className={inputClass} />
          </Field>
          <Field label="Main link" hint="Where the card opens. Leave empty to use the live site, then GitHub.">
            <input type="url" value={form.href} onChange={(e) => set("href", e.target.value)} placeholder="https://" className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Order" hint="Lower shows first.">
              <input type="number" value={form.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} className={inputClass} />
            </Field>
            <label className="flex items-center gap-2.5 self-center pt-2 text-[14px] text-ink/85 cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => set("published", e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Show on site
            </label>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 mt-10 flex items-center justify-end gap-3 border-t border-ink/10 bg-canvas py-4">
        {error && (
          <p role="alert" className="mr-auto text-[13px] text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <Button variant="secondary" onClick={cancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving || uploading > 0}>
          {saving ? "Saving…" : initial ? "Save changes" : "Add project"}
        </Button>
      </div>
    </form>
  );
}

function IconBtn({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-6 w-6 items-center justify-center rounded text-ink/70 hover:bg-ink/10 hover:text-ink disabled:opacity-30 cursor-pointer"
    >
      {children}
    </button>
  );
}
