import type { ReactNode } from "react";
import Image from "next/image";

export function PhoneMock({
  src,
  alt = "",
  sizes,
  priority = false,
  className = "w-full",
  children,
}: {
  src?: string;
  alt?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`relative aspect-[390/844] ${className}`}>
      <div className="absolute inset-[2.8%_3.6%] overflow-hidden rounded-[9%] bg-[#E7ECFE]">
        {children ?? (
          <Image src={src ?? ""} alt={alt} fill priority={priority} sizes={sizes} className="object-cover object-top" />
        )}
      </div>
      <svg viewBox="0 0 390 844" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        <rect x="5" y="5" width="380" height="834" rx="54" fill="none" stroke="#f4f6fb" strokeWidth="9" />
        <rect x="1.5" y="1.5" width="387" height="841" rx="58" fill="none" stroke="#8e97ad" strokeWidth="3" />
      </svg>
    </div>
  );
}
