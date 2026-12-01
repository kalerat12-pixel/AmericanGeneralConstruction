"use client";

import { useState } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { IconCheck } from "@/components/ui/icons";

export function ContactForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [formError, setFormError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("sending");
    setFormError(null);
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries([...fd.entries()].map(([k, v]) => [k, String(v)]).filter(([, v]) => v !== ""));
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (!res?.ok) {
      setErrors(data?.fields ?? {});
      setFormError(data?.error ?? "Something went wrong. Please try again.");
      setStatus("idle");
      return;
    }
    setStatus("sent");
  };

  if (status === "sent") {
    return (
      <div role="status" className="rounded-3xl bg-white p-8 text-center ring-1 ring-line">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success"><IconCheck /></span>
        <p className="mt-4 text-lg font-semibold">Message sent</p>
        <p className="mt-1 text-muted">Thanks — we&apos;ll get back to you within one business day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 rounded-3xl bg-white p-6 ring-1 ring-line shadow-card sm:grid-cols-2 sm:p-8">
      {formError && <p role="alert" className="rounded-xl bg-accent-soft px-4 py-3 text-sm font-medium text-accent-hover sm:col-span-2">{formError}</p>}
      <Field label="Name" htmlFor="name" error={errors.name}><Input id="name" name="name" autoComplete="name" required maxLength={120} invalid={!!errors.name} /></Field>
      <Field label="Email" htmlFor="email" error={errors.email}><Input id="email" name="email" type="email" autoComplete="email" required maxLength={254} invalid={!!errors.email} /></Field>
      <Field label="Company" htmlFor="company" optional><Input id="company" name="company" autoComplete="organization" maxLength={120} /></Field>
      <Field label="Topic" htmlFor="topic">
        <Select id="topic" name="topic" defaultValue="quote">
          <option value="quote">Quote for a large order</option>
          <option value="order">Question about my order</option>
          <option value="wholesale">Wholesale / partnership</option>
          <option value="other">Something else</option>
        </Select>
      </Field>
      <div className="sm:col-span-2">
        <Field label="Message" htmlFor="message" error={errors.message}><Textarea id="message" name="message" required minLength={10} maxLength={4000} rows={5} invalid={!!errors.message} /></Field>
      </div>
      <div aria-hidden className="absolute -left-[9999px]"><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="sm:col-span-2"><Button type="submit" size="lg" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"}</Button></div>
    </form>
  );
}
