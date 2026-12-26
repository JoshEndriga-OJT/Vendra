"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

/** Plain <img> with a placeholder for empty or broken URLs. */
export function SafeImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!src || failed === src) {
    return (
      <div role="img" aria-label={alt} className={`flex items-center justify-center bg-slate-100 text-slate-400 ${className}`}>
        <ImageOff className="size-6" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={`object-cover ${className}`}
      onError={() => setFailed(src)}
      // Catches images that failed before hydration attached onError.
      ref={(el) => {
        if (el?.complete && el.naturalWidth === 0) setFailed(src);
      }}
    />
  );
}
