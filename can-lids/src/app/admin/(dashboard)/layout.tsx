import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { logout } from "../actions";
import { SITE } from "@/config/site";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-dvh bg-sand-2">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-14 max-w-[1300px] items-center justify-between px-5">
          <nav className="flex items-center gap-5 text-sm">
            <Link href="/admin" className="font-bold tracking-tight">{SITE.name} <span className="font-medium text-muted">admin</span></Link>
            <Link href="/admin" className="text-ink-2 hover:text-ink">Orders</Link>
            {!process.env.RESEND_API_KEY && <Link href="/admin/outbox" className="text-ink-2 hover:text-ink">Email outbox (dev)</Link>}
            <Link href="/" className="text-ink-2 hover:text-ink">View site ↗</Link>
          </nav>
          <form action={logout}><button className="text-sm font-medium text-muted hover:text-ink">Sign out</button></form>
        </div>
      </header>
      <main className="mx-auto max-w-[1300px] px-5 py-8">{children}</main>
    </div>
  );
}
