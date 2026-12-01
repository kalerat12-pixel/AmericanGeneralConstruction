import { Container } from "@/components/ui/layout";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <Container className="max-w-3xl py-14 sm:py-20">
      <h1 className="text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">{title}</h1>
      <p className="mt-3 text-sm text-muted">Last updated {updated}</p>
      <p className="mt-6 rounded-2xl bg-warn-soft px-4 py-3 text-sm text-warn">
        Template text — have it reviewed by a lawyer and fill in your business details before launch.
      </p>
      <div className="prose-legal mt-8">{children}</div>
    </Container>
  );
}
