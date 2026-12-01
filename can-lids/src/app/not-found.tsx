import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="text-sm font-semibold text-accent">404</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Page not found</h1>
        <p className="mt-3 text-muted">That link may have expired or moved.</p>
        <Link href="/" className="mt-8 inline-flex h-11 items-center rounded-full bg-ink px-5 font-semibold text-white">Back to home</Link>
      </div>
    </main>
  );
}
