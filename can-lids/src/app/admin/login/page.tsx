import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { LoginForm } from "./login-form";
import { SITE } from "@/config/site";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center bg-sand-2 px-5">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 ring-1 ring-line shadow-card">
        <p className="text-sm font-semibold text-muted">{SITE.name} admin</p>
        <h1 className="mt-1 text-2xl font-semibold">Sign in</h1>
        <LoginForm />
      </div>
    </main>
  );
}
