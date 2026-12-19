import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — Harsh Raj",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="relative z-10 min-h-screen bg-canvas text-ink">{children}</div>
  );
}
