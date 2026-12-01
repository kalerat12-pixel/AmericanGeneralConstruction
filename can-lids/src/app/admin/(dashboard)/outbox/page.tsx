import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";

/** Development helper: previews emails saved to storage/outbox when RESEND_API_KEY isn't set. */
export default async function Outbox({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  await requireAdmin();
  if (process.env.RESEND_API_KEY) notFound();
  const dir = resolve(/* turbopackIgnore: true */ process.env.LOCAL_STORAGE_DIR || "./storage", "outbox");
  const files = (await readdir(dir).catch(() => [] as string[])).filter((f) => f.endsWith(".html")).sort().reverse();
  const { f } = await searchParams;
  const selected = f && files.includes(f) ? f : files[0];
  const html = selected ? await readFile(resolve(/* turbopackIgnore: true */ dir, selected), "utf8") : null;
  const to = html?.match(/<!-- to: (.*?) \|/)?.[1];

  return (
    <>
      <h1 className="text-2xl font-semibold">Email outbox <span className="text-base font-normal text-muted">(development — set RESEND_API_KEY to send for real)</span></h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[340px_1fr]">
        <ul className="max-h-[75vh] space-y-1 overflow-auto rounded-2xl bg-white p-2 ring-1 ring-line">
          {files.length === 0 && <li className="p-4 text-sm text-muted">No emails yet.</li>}
          {files.map((file) => (
            <li key={file}>
              <a href={`/admin/outbox?f=${encodeURIComponent(file)}`} className={`block rounded-xl px-3 py-2 text-sm ${file === selected ? "bg-ink text-white" : "hover:bg-sand"}`}>
                {file.slice(25).replace(/\.html$/, "").replace(/-/g, " ")}
                <span className={`block text-xs ${file === selected ? "text-white/60" : "text-muted"}`}>{file.slice(0, 19).replace("T", " ")}</span>
              </a>
            </li>
          ))}
        </ul>
        {html && (
          <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
            <p className="border-b border-line px-4 py-2 text-sm text-muted">To: {to}</p>
            <iframe title="Email preview" srcDoc={html} sandbox="" className="h-[75vh] w-full" />
          </div>
        )}
      </div>
    </>
  );
}
