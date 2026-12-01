"use client";

import { useActionState, useState } from "react";
import { respondToProof, type ProofActionState } from "./actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";

export function ProofActions({ token, changesPending }: { token: string; changesPending: boolean }) {
  const [state, action, pending] = useActionState<ProofActionState, FormData>(respondToProof, {});
  const [mode, setMode] = useState<"approve" | "changes">("approve");

  if (state.ok && state.message === "changes") {
    return <p role="status" className="rounded-2xl bg-success-soft p-5 font-medium text-success">Thanks — we&apos;ve got your notes and will send a revised proof shortly.</p>;
  }

  return (
    <div className="rounded-3xl bg-white p-6 ring-1 ring-line shadow-card sm:p-7">
      {changesPending && <p className="mb-5 rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">You&apos;ve requested changes — we&apos;ll send a revised proof. You can still approve this one.</p>}
      <div role="tablist" aria-label="Your response" className="inline-flex rounded-full bg-sand p-1">
        {(["approve", "changes"] as const).map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
            className={`h-9 rounded-full px-4 text-sm font-semibold transition ${mode === m ? "bg-ink text-white" : "text-ink-2"}`}>
            {m === "approve" ? "Approve" : "Request changes"}
          </button>
        ))}
      </div>
      <form action={action} className="mt-5 space-y-4">
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="action" value={mode} />
        {mode === "approve" ? (
          <>
            <label className="flex cursor-pointer gap-3 text-[15px]">
              <input type="checkbox" name="confirm" required className="mt-0.5 h-5 w-5 flex-none accent-ink" />
              <span>I&apos;ve checked the artwork, colors and spelling. Print it. I understand custom orders can&apos;t be refunded after approval.</span>
            </label>
            <Button type="submit" size="lg" className="w-full" disabled={pending}>{pending ? "Approving…" : "Approve proof & start printing"}</Button>
          </>
        ) : (
          <>
            <label htmlFor="message" className="block text-sm font-medium">What would you like changed?</label>
            <Textarea id="message" name="message" required minLength={5} maxLength={2000} rows={4} placeholder="e.g. Make the logo a little smaller, or switch the logo to white." />
            <Button type="submit" variant="secondary" size="lg" className="w-full" disabled={pending}>{pending ? "Sending…" : "Send change request"}</Button>
          </>
        )}
        {state.error && <p role="alert" className="text-sm font-medium text-danger">{state.error}</p>}
      </form>
    </div>
  );
}
