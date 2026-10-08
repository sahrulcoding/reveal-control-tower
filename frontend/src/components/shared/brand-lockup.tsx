"use client";
import Image from "next/image";
import { useState } from "react";

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  const [missing, setMissing] = useState(false);
  return (
    <span className={`brand-asset ${compact ? "brand-asset-compact" : ""}`}>
      {missing ? (
        <span className="text-sm font-semibold">IndonesiaRe</span>
      ) : (
        <Image
          src="/brand/indonesiare-logo.png"
          alt="IndonesiaRe"
          width={900}
          height={900}
          unoptimized
          onError={() => setMissing(true)}
        />
      )}
    </span>
  );
}
