"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { amountToFreeShipping, computeTotals, MAX_QUANTITY, MIN_QUANTITY, nextTier, QUICK_QUANTITIES, SHIPPING, TIERS, tierFor, tierRangeLabel, tierUnitCents } from "@/config/pricing";
import { DEFAULT_LID_COLOR, DEFAULT_LOGO_COLOR, FILAMENT_COLORS, getColor } from "@/config/colors";
import { SITE } from "@/config/site";
import { money, formatBytes } from "@/lib/format";
import { buildLogoMask, DEFAULT_LOGO_SETTINGS, loadImage, suggestSettings, tintMask, type LogoSettings } from "@/lib/logo";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { IconArrowRight, IconCheck, IconCube, IconLock, IconProof, IconUpload } from "@/components/ui/icons";
import { LidPreview2D, type LidPreviewHandle } from "./lid-preview-2d";
import { Swatches } from "./swatches";

const LidViewer = dynamic(() => import("./lid-viewer").then((m) => m.LidViewer), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-sm text-muted">Loading 3D…</div>,
});

const ACCEPT = { "image/png": "png", "image/jpeg": "jpg", "image/svg+xml": "svg" } as const;
const SAMPLES = [
  { file: "kettlecrest", label: "Brewery" },
  { file: "ironvale", label: "Gym" },
  { file: "velora", label: "Events" },
];

type UploadState =
  | { status: "idle" }
  | { status: "uploading"; name: string }
  | { status: "ready"; name: string; size: number; uploadId: string }
  | { status: "error"; message: string };

function guessType(file: File): keyof typeof ACCEPT | null {
  if (file.type in ACCEPT) return file.type as keyof typeof ACCEPT;
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext === "png") return "image/png";
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "svg") return "image/svg+xml";
  return null;
}

export function Customizer({ initialQuantity, canceled }: { initialQuantity: number; canceled: boolean }) {
  // Design
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [settings, setSettings] = useState<LogoSettings>(DEFAULT_LOGO_SETTINGS);
  const [upload, setUpload] = useState<UploadState>({ status: "idle" });
  const [lidColor, setLidColor] = useState(DEFAULT_LID_COLOR);
  const [logoColor, setLogoColor] = useState(DEFAULT_LOGO_COLOR);
  const [qtyInput, setQtyInput] = useState(String(initialQuantity));
  const [view, setView] = useState<"2d" | "3d">("2d");
  const [onCan, setOnCan] = useState(false);
  const [guides, setGuides] = useState(true);
  const [dragging, setDragging] = useState(false);

  // Details
  const [form, setForm] = useState({ businessName: "", contactName: "", email: "", phone: "", notes: "", website: "" });
  const [permission, setPermission] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(canceled ? "Checkout was canceled — your design is still here. You can try again when you're ready." : null);

  const previewRef = useRef<LidPreviewHandle>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrl = useRef<string | null>(null);

  useEffect(() => () => { if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); }, []);

  const lidHex = getColor(lidColor)!.hex;
  const logoHex = getColor(logoColor)!.hex;

  const mask = useMemo(() => (img ? buildLogoMask(img, settings, 30) : null), [img, settings]);
  const tinted = useMemo(() => (mask && !mask.empty ? tintMask(mask.canvas, logoHex) : null), [mask, logoHex]);

  const parsedQty = Number(qtyInput);
  const totals = computeTotals(parsedQty);
  const shownTotals = totals ?? computeTotals(Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.round(parsedQty) || MIN_QUANTITY)))!;
  const qtyError =
    qtyInput.trim() === "" || !Number.isFinite(parsedQty) || !Number.isInteger(parsedQty) || parsedQty < MIN_QUANTITY
      ? "Enter how many lids you need (whole number)."
      : parsedQty > MAX_QUANTITY
        ? `For more than ${MAX_QUANTITY.toLocaleString()} lids, contact us for a quote.`
        : null;
  const setQty = (n: number) => setQtyInput(String(Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, n))));
  const upsell = totals ? nextTier(totals.quantity) : null;

  const handleFile = useCallback(async (file: File) => {
    setErrors((e) => ({ ...e, uploadId: "" }));
    const type = guessType(file);
    if (!type) return setUpload({ status: "error", message: "Please upload a PNG, JPG or SVG file." });
    if (file.size > SITE.maxLogoBytes) return setUpload({ status: "error", message: `That file is ${formatBytes(file.size)} — the limit is 10 MB.` });

    // Preview locally straight away.
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    const url = URL.createObjectURL(file);
    objectUrl.current = url;
    try {
      const image = await loadImage(url);
      setImg(image);
      setSettings(suggestSettings(image));
    } catch {
      return setUpload({ status: "error", message: "We couldn't read that image. Try exporting it again as PNG or SVG." });
    }

    // Upload in the background: reserve → PUT → verify.
    setUpload({ status: "uploading", name: file.name });
    try {
      const res = await fetch("/api/uploads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: file.name, contentType: type, size: file.size }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      const target = data.target as
        | { kind: "put"; url: string; headers: Record<string, string> }
        | { kind: "vercel-blob"; pathname: string; handleUploadUrl: string; contentType: string };
      if (target.kind === "vercel-blob") {
        const { upload } = await import("@vercel/blob/client");
        await upload(target.pathname, file, {
          access: "private",
          handleUploadUrl: target.handleUploadUrl,
          clientPayload: data.uploadId,
          contentType: target.contentType,
        });
      } else {
        const put = await fetch(target.url, { method: "PUT", headers: target.headers, body: file });
        if (!put.ok) throw new Error((await put.json().catch(() => null))?.error || "Upload failed.");
      }
      const done = await fetch(`/api/uploads/${data.uploadId}/complete`, { method: "POST" });
      const doneData = await done.json();
      if (!done.ok) throw new Error(doneData.error || "Upload failed.");
      setUpload({ status: "ready", name: file.name, size: file.size, uploadId: data.uploadId });
    } catch (err) {
      setUpload({ status: "error", message: (err as Error).message || "Upload failed. Please try again." });
    }
  }, []);

  const loadSample = async (name: string) => {
    const blob = await (await fetch(`/images/logos/${name}.svg`)).blob();
    handleFile(new File([blob], `sample-${name}.svg`, { type: "image/svg+xml" }));
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const errs: Record<string, string> = {};
    if (upload.status !== "ready") errs.uploadId = upload.status === "uploading" ? "Your logo is still uploading — one moment." : "Please upload your logo.";
    else if (mask?.empty) errs.uploadId = "Nothing would be printed with these settings — try another engraving option.";
    if (!form.businessName.trim()) errs.businessName = "Enter your business name.";
    if (!form.contactName.trim()) errs.contactName = "Enter a contact name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = "Enter a valid email address.";
    if (qtyError) errs.quantity = qtyError;
    if (!permission) errs.permission = "Please confirm you own or have permission to use this logo.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      document.getElementById(first === "uploadId" ? "logo-upload" : first)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uploadId: upload.status === "ready" ? upload.uploadId : "",
          quantity: parsedQty,
          lidColor,
          logoColor,
          logoMode: settings.mode,
          logoThreshold: settings.threshold,
          logoScale: settings.scale,
          ...form,
          phone: form.phone || undefined,
          notes: form.notes || undefined,
          website: form.website || undefined,
          permission,
          previewDataUrl: previewRef.current?.snapshot(640) ?? undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.fields ?? {});
        setFormError(data.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }
      window.location.assign(data.url);
    } catch {
      setFormError("We couldn't reach the server. Check your connection and try again.");
      setSubmitting(false);
    }
  };

  const previewLabel = `Top view of a ${getColor(lidColor)!.name} lid with ${img ? "your logo" : "an empty logo area"} in ${getColor(logoColor)!.name}`;

  return (
    <form onSubmit={submit} noValidate className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
      {/* PREVIEW */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-[2rem] bg-sand ring-1 ring-line">
          <div className="flex items-center justify-between gap-3 p-3">
            <div role="tablist" aria-label="Preview mode" className="inline-flex rounded-full bg-white p-1 ring-1 ring-line">
              {(["2d", "3d"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition ${view === v ? "bg-ink text-white" : "text-ink-2 hover:bg-sand"}`}
                >
                  {v === "3d" && <IconCube width={16} height={16} />}
                  {v === "2d" ? "Top view" : "3D"}
                </button>
              ))}
            </div>
            {view === "2d" ? (
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink-2">
                <input type="checkbox" checked={guides} onChange={(e) => setGuides(e.target.checked)} className="h-4 w-4 accent-ink" />
                Print area
              </label>
            ) : (
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink-2">
                <input type="checkbox" checked={onCan} onChange={(e) => setOnCan(e.target.checked)} className="h-4 w-4 accent-ink" />
                On a can
              </label>
            )}
          </div>
          <div className="relative aspect-square">
            <div className={view === "2d" ? "absolute inset-0 p-4 sm:p-8" : "hidden"}>
              <LidPreview2D ref={previewRef} lidHex={lidHex} logoHex={logoHex} logo={tinted} guides={guides} label={previewLabel} />
            </div>
            {view === "3d" && <LidViewer lidHex={lidHex} logoHex={logoHex} logo={tinted} showCan={onCan} className="absolute inset-0" />}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-white/60 px-5 py-3.5 text-sm">
            <span><span className="font-semibold">{getColor(lidColor)!.name}</span> lid · <span className="font-semibold">{getColor(logoColor)!.name}</span> logo</span>
            <span className="text-muted">Print area {SITE.logoArea.widthMm} × {SITE.logoArea.heightMm} mm</span>
          </div>
        </div>
        <p className="mt-3 px-2 text-[13px] text-muted">
          {view === "3d" ? "Drag to rotate, scroll or pinch to zoom. " : ""}On-screen colors are approximate. Your emailed proof is the final reference.
        </p>
      </div>

      {/* FORM */}
      <div className="space-y-6">
        {formError && (
          <div role="alert" className="rounded-2xl bg-accent-soft px-5 py-4 text-sm font-medium text-accent-hover ring-1 ring-accent/20">{formError}</div>
        )}

        <Step n={1} title="Upload your logo" subtitle="PNG, JPG or SVG · up to 10 MB · wide logos work best">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files?.[0]; if (f) handleFile(f); }}
            className={`relative rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${dragging ? "border-ink bg-sand" : errors.uploadId ? "border-danger/60 bg-accent-soft/40" : "border-line-strong bg-sand-2 hover:border-subtle"}`}
          >
            <input
              ref={fileInputRef}
              id="logo-upload"
              type="file"
              accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
              className="sr-only"
              aria-describedby="logo-upload-status"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }}
            />
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-white ring-1 ring-line"><IconUpload /></span>
            <p className="mt-3 font-semibold">
              <label htmlFor="logo-upload" className="cursor-pointer underline underline-offset-4 hover:text-accent">Choose a file</label> or drag it here
            </p>
            <div id="logo-upload-status" aria-live="polite" className="mt-2 text-sm">
              {upload.status === "idle" && <span className="text-muted">Your file is stored privately and only used for your order.</span>}
              {upload.status === "uploading" && <span className="inline-flex items-center gap-2 text-muted"><span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-line-strong border-t-ink" />Uploading {upload.name}…</span>}
              {upload.status === "ready" && <span className="inline-flex items-center gap-1.5 font-medium text-success"><IconCheck width={16} height={16} />{upload.name} · {formatBytes(upload.size)}</span>}
              {upload.status === "error" && <span className="font-medium text-danger" role="alert">{upload.message}</span>}
            </div>
            {errors.uploadId && <p className="mt-2 text-sm font-medium text-danger" role="alert">{errors.uploadId}</p>}
          </div>
          <p className="mt-3 text-[13px] text-muted">
            No logo handy? Try a sample:{" "}
            {SAMPLES.map((s, i) => (
              <span key={s.file}>
                <button type="button" onClick={() => loadSample(s.file)} className="font-medium text-ink underline underline-offset-4 hover:text-accent">{s.label}</button>
                {i < SAMPLES.length - 1 ? ", " : ""}
              </span>
            ))}
          </p>

          {img && (
            <div className="mt-5 grid gap-4 rounded-2xl bg-white p-4 ring-1 ring-line sm:grid-cols-2">
              <fieldset>
                <legend className="mb-2 text-sm font-medium">What should we print?</legend>
                <div className="flex flex-col gap-1.5 text-sm">
                  {([
                    ["shape", "The whole logo shape"],
                    ["dark", "Only the dark parts"],
                    ["light", "Only the light parts"],
                  ] as const).map(([mode, label]) => (
                    <label key={mode} className="inline-flex cursor-pointer items-center gap-2">
                      <input type="radio" name="logoMode" checked={settings.mode === mode} onChange={() => setSettings((s) => ({ ...s, mode }))} className="h-4 w-4 accent-ink" />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="space-y-4">
                {settings.mode !== "shape" && (
                  <label className="block text-sm">
                    <span className="mb-1 flex justify-between font-medium">Sensitivity <span className="font-normal text-muted">{settings.threshold}</span></span>
                    <input type="range" min={40} max={230} value={settings.threshold} onChange={(e) => setSettings((s) => ({ ...s, threshold: +e.target.value }))} className="w-full accent-ink" />
                  </label>
                )}
                <label className="block text-sm">
                  <span className="mb-1 flex justify-between font-medium">Logo size <span className="font-normal text-muted">{settings.scale}%</span></span>
                  <input type="range" min={50} max={100} step={5} value={settings.scale} onChange={(e) => setSettings((s) => ({ ...s, scale: +e.target.value }))} className="w-full accent-ink" />
                </label>
              </div>
              {mask?.empty && <p className="text-sm font-medium text-danger sm:col-span-2" role="alert">Nothing would be printed with these settings — try another option.</p>}
              <p className="text-[13px] text-muted sm:col-span-2">Your logo is printed in one color. Fine details under ~0.4 mm may be simplified — we&apos;ll flag anything on your proof.</p>
            </div>
          )}
        </Step>

        <Step n={2} title="Pick your colors" subtitle="Six PETG colors. Your logo color also trims the edge and thumb tab.">
          <div className="space-y-6">
            <Swatches name="lidColor" legend="Lid color" value={lidColor} onChange={(id) => { setLidColor(id); if (id === logoColor) setLogoColor(FILAMENT_COLORS.find((c) => c.id !== id)!.id); }} />
            <Swatches name="logoColor" legend="Logo color" value={logoColor} onChange={setLogoColor} disabledId={lidColor} disabledReason="same as lid" />
            {errors.logoColor && <p className="text-sm font-medium text-danger" role="alert">{errors.logoColor}</p>}
          </div>
        </Step>

        <Step n={3} title="How many lids?" subtitle="Order from 1. The more you order, the less each lid costs.">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full bg-white ring-1 ring-line-strong">
              <button type="button" onClick={() => setQty((totals?.quantity ?? MIN_QUANTITY) - 1)} disabled={(totals?.quantity ?? 0) <= MIN_QUANTITY}
                className="h-11 w-11 rounded-full text-xl font-semibold text-ink-2 hover:bg-sand disabled:opacity-30" aria-label="One fewer lid">−</button>
              <label htmlFor="quantity" className="sr-only">Quantity</label>
              <input id="quantity" type="number" inputMode="numeric" min={MIN_QUANTITY} max={MAX_QUANTITY} step={1}
                value={qtyInput} onChange={(e) => setQtyInput(e.target.value)}
                onBlur={() => { if (!qtyError) setQty(parsedQty); }}
                aria-invalid={!!(errors.quantity || qtyError) || undefined} aria-describedby="quantity-help"
                className="h-11 w-20 bg-transparent text-center text-lg font-semibold tabular-nums [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
              <button type="button" onClick={() => setQty((totals?.quantity ?? 0) + 1)} disabled={(totals?.quantity ?? 0) >= MAX_QUANTITY}
                className="h-11 w-11 rounded-full text-xl font-semibold text-ink-2 hover:bg-sand disabled:opacity-30" aria-label="One more lid">+</button>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Quick quantities">
              {QUICK_QUANTITIES.map((q) => (
                <button key={q} type="button" onClick={() => setQty(q)} aria-pressed={totals?.quantity === q}
                  className={`h-9 rounded-full px-3.5 text-sm font-semibold ring-1 transition ${totals?.quantity === q ? "bg-ink text-white ring-ink" : "bg-white text-ink-2 ring-line-strong hover:ring-ink"}`}>
                  {q}
                </button>
              ))}
            </div>
          </div>
          <p id="quantity-help" className="mt-3 min-h-5 text-sm" aria-live="polite">
            {qtyError || errors.quantity ? (
              <span className="font-medium text-danger" role="alert">{qtyError ?? errors.quantity}</span>
            ) : upsell ? (
              <span className="text-muted">Add <strong className="text-ink">{upsell.addQty} more</strong> to get {upsell.tier.discountPercent}% off every lid ({money(tierUnitCents(upsell.tier))} each).</span>
            ) : (
              <span className="font-medium text-success">You&apos;re getting our best price.</span>
            )}
          </p>

          <table className="mt-4 w-full text-left text-sm">
            <caption className="sr-only">Volume pricing</caption>
            <thead className="text-xs tracking-wide text-muted uppercase">
              <tr><th className="pb-2 font-semibold">Quantity</th><th className="pb-2 font-semibold">Discount</th><th className="pb-2 text-right font-semibold">Per lid</th></tr>
            </thead>
            <tbody>
              {TIERS.map((t) => {
                const active = tierFor(shownTotals.quantity).id === t.id;
                return (
                  <tr key={t.id} className={active ? "bg-sand font-semibold text-ink" : "text-ink-2"} aria-current={active ? "true" : undefined}>
                    <td className="rounded-l-xl px-3 py-2">{tierRangeLabel(t)}</td>
                    <td className="px-3 py-2">{t.discountPercent ? `${t.discountPercent}% off` : "—"}</td>
                    <td className="rounded-r-xl px-3 py-2 text-right tabular-nums">{money(tierUnitCents(t))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Step>

        <Step n={4} title="Your details" subtitle="We'll email your proof here.">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Business name" htmlFor="businessName" error={errors.businessName}>
                <Input id="businessName" autoComplete="organization" value={form.businessName} onChange={set("businessName")} maxLength={120} required invalid={!!errors.businessName} describedBy={errors.businessName ? "businessName-error" : undefined} />
              </Field>
            </div>
            <Field label="Contact name" htmlFor="contactName" error={errors.contactName}>
              <Input id="contactName" autoComplete="name" value={form.contactName} onChange={set("contactName")} maxLength={120} required invalid={!!errors.contactName} describedBy={errors.contactName ? "contactName-error" : undefined} />
            </Field>
            <Field label="Email" htmlFor="email" error={errors.email}>
              <Input id="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} maxLength={254} required invalid={!!errors.email} describedBy={errors.email ? "email-error" : undefined} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Phone" htmlFor="phone" optional error={errors.phone}>
                <Input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} maxLength={40} invalid={!!errors.phone} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Order notes" htmlFor="notes" optional hint="Event date, placement requests, anything we should know." error={errors.notes}>
                <Textarea id="notes" value={form.notes} onChange={set("notes")} maxLength={1000} rows={3} describedBy="notes-hint" />
              </Field>
            </div>
            <div aria-hidden className="absolute -left-[9999px]">
              <label htmlFor="website">Website</label>
              <input id="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
            </div>
          </div>
        </Step>

        {/* SUMMARY */}
        <section aria-labelledby="summary-title" className="rounded-3xl bg-ink p-6 text-white sm:p-8">
          <h2 id="summary-title" className="text-lg font-semibold">Order summary</h2>
          <dl className="mt-5 space-y-2.5 text-[15px]">
            <div className="flex justify-between"><dt className="text-white/70">{shownTotals.quantity} custom lid{shownTotals.quantity === 1 ? "" : "s"} × {money(shownTotals.unitCents)}</dt><dd>{money(shownTotals.subtotalCents)}</dd></div>
            {shownTotals.savingsCents > 0 && (
              <div className="flex justify-between text-[#7ee2a8]"><dt>Volume discount ({shownTotals.tier.discountPercent}%) — you save</dt><dd>{money(shownTotals.savingsCents)}</dd></div>
            )}
            <div className="flex justify-between"><dt className="text-white/70">{shownTotals.shippingCents === 0 ? SHIPPING.freeLabel : SHIPPING.label}</dt><dd className={shownTotals.shippingCents === 0 ? "font-semibold text-[#7ee2a8]" : ""}>{shownTotals.shippingCents === 0 ? "Free" : money(shownTotals.shippingCents)}</dd></div>
            {amountToFreeShipping(shownTotals.subtotalCents) > 0 && (
              <p className="text-[13px] text-white/60">Add {money(amountToFreeShipping(shownTotals.subtotalCents))} more in lids for free shipping.</p>
            )}
            <div className="flex justify-between border-t border-white/15 pt-3 text-lg font-semibold"><dt>Total</dt><dd>{money(shownTotals.totalCents)}</dd></div>
          </dl>

          <div className="mt-6 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
            <label className="flex cursor-pointer gap-3 text-[15px]">
              <input id="permission" type="checkbox" checked={permission} onChange={(e) => setPermission(e.target.checked)} className="mt-0.5 h-5 w-5 flex-none accent-accent" aria-invalid={!!errors.permission || undefined} aria-describedby={errors.permission ? "permission-error" : undefined} required />
              <span>I own or have permission to use this logo.</span>
            </label>
            {errors.permission && <p id="permission-error" className="mt-2 text-sm font-medium text-[#ff9b8a]" role="alert">{errors.permission}</p>}
          </div>

          <p className="mt-5 flex gap-2.5 text-sm text-white/70">
            <IconProof width={18} height={18} className="mt-0.5 flex-none text-accent" />
            You&apos;ll receive a digital proof by email to approve before anything is printed. Free revisions until it&apos;s right.
          </p>

          <Button type="submit" variant="accent" size="lg" className="mt-6 w-full" disabled={submitting}>
            {submitting ? "Starting secure checkout…" : <>Continue to secure checkout <IconArrowRight width={18} height={18} /></>}
          </Button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[13px] text-white/60">
            <IconLock width={14} height={14} /> Secure payment by Stripe · Shipping address collected at checkout
          </p>
        </section>
      </div>
    </form>
  );
}

function Step({ n, title, subtitle, children }: { n: number; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`step-${n}`} className="rounded-3xl bg-white p-6 ring-1 ring-line shadow-card sm:p-7">
      <div className="mb-5 flex gap-3.5">
        <span aria-hidden className="inline-flex h-8 w-8 flex-none items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">{n}</span>
        <div>
          <h2 id={`step-${n}`} className="text-lg leading-8 font-semibold"><span className="sr-only">Step {n}: </span>{title}</h2>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}
