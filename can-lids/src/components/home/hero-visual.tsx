"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useState } from "react";
import { buildLogoMask, engraveLogo, loadImage, suggestSettings } from "@/lib/logo";
import { IconCube } from "@/components/ui/icons";

const LidViewer = dynamic(() => import("@/components/customizer/lid-viewer").then((m) => m.LidViewer), { ssr: false });

export function HeroVisual() {
  const [mode, setMode] = useState<"photo" | "3d">("photo");
  const [logo, setLogo] = useState<HTMLCanvasElement | null>(null);

  const open3d = async () => {
    setMode("3d");
    if (!logo) {
      const img = await loadImage("/images/logos/kettlecrest.svg");
      setLogo(engraveLogo(buildLogoMask(img, suggestSettings(img), 30).canvas, { hex: "#17181B" }));
    }
  };

  return (
    <div className="relative aspect-[14/15] w-full overflow-hidden rounded-[2rem] bg-sand">
      {mode === "photo" ? (
        <Image
          src="/images/hero.webp"
          alt="Three cans fitted with custom clip-on lids over the drink opening: a black lid, a yellow lid and a red-and-black color-shift lid, each with a logo engraved into the top"
          fill
          priority
          sizes="(min-width: 1024px) 560px, 100vw"
          className="object-cover"
        />
      ) : (
        <LidViewer paint={{ hex: "#17181B" }} logo={logo} className="absolute inset-0" />
      )}
      <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3">
        <div className="hidden rounded-2xl bg-white/90 px-4 py-3 text-sm shadow-card ring-1 ring-line backdrop-blur sm:block">
          <p className="font-semibold">Onyx Black · engraved logo</p>
          <p className="text-muted">Sample brand shown</p>
        </div>
        <button
          type="button"
          onClick={mode === "photo" ? open3d : () => setMode("photo")}
          className="ml-auto inline-flex h-11 items-center gap-2 rounded-full bg-ink px-4 whitespace-nowrap text-sm font-semibold text-white shadow-lift transition hover:bg-ink-2"
          aria-pressed={mode === "3d"}
        >
          <IconCube width={18} height={18} />
          {mode === "photo" ? "Spin in 3D" : "Back to photo"}
        </button>
      </div>
    </div>
  );
}
