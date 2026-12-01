import type { Metadata } from "next";
import { Container } from "@/components/ui/layout";
import { Customizer } from "@/components/customizer/customizer";
import { DEFAULT_PACK_ID, isPackId } from "@/config/pricing";

export const metadata: Metadata = {
  title: "Design your lids",
  description: "Upload your logo, choose lid and logo colors, preview in 2D and 3D, and order custom can lids in packs of 20, 50 or 100.",
  alternates: { canonical: "/design" },
};

export default async function DesignPage({ searchParams }: { searchParams: Promise<{ pack?: string; canceled?: string }> }) {
  const sp = await searchParams;
  const pack = sp.pack && isPackId(sp.pack) ? sp.pack : DEFAULT_PACK_ID;
  return (
    <Container className="pt-8 pb-24 sm:pt-12">
      <div className="mb-10 max-w-2xl">
        <h1 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">Design your lids</h1>
        <p className="mt-3 text-lg text-muted">Upload your logo, pick your colors and pack size. You&apos;ll approve a proof before we print.</p>
      </div>
      <Customizer initialPack={pack} canceled={sp.canceled === "1"} />
    </Container>
  );
}
