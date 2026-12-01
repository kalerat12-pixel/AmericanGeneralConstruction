import type { Metadata } from "next";
import { Container } from "@/components/ui/layout";
import { Customizer } from "@/components/customizer/customizer";
import { DEFAULT_QUANTITY, isValidQuantity } from "@/config/pricing";

export const metadata: Metadata = {
  title: "Design your lids",
  description: "Upload your logo, choose a lid color, preview your engraved logo in 2D and 3D, and order custom can lids — from 1 lid, with volume discounts up to 40%.",
  alternates: { canonical: "/design" },
};

export default async function DesignPage({ searchParams }: { searchParams: Promise<{ qty?: string; canceled?: string }> }) {
  const sp = await searchParams;
  const q = Number(sp.qty);
  const quantity = isValidQuantity(q) ? q : DEFAULT_QUANTITY;
  return (
    <Container className="pt-8 pb-24 sm:pt-12">
      <div className="mb-10 max-w-2xl">
        <h1 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">Design your lids</h1>
        <p className="mt-3 text-lg text-muted">Upload your logo, pick a color and how many you need. You&apos;ll approve a proof before we print.</p>
      </div>
      <Customizer initialQuantity={quantity} canceled={sp.canceled === "1"} />
    </Container>
  );
}
