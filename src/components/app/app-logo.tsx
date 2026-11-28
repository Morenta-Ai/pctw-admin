import Image from "next/image";

import { cn } from "@/lib/utils";

/** The Revive "RF" mark on a light tile, matching the apps' icon. */
export function AppLogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-white p-1",
        className,
      )}
    >
      <Image
        src="/brand/revive-mark.png"
        alt=""
        width={160}
        height={156}
        className="size-full object-contain"
      />
    </span>
  );
}

/** The Revive mark, then "Revive" over the product label. Drawn for navy. */
export function AppLogo({
  label = "Admin",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <AppLogoMark />
      <span className="flex flex-col leading-tight">
        <span className="font-heading text-lg font-bold text-white">
          Revive
        </span>
        <span className="text-[11px] font-bold tracking-[0.15em] text-lime uppercase">
          {label}
        </span>
      </span>
    </span>
  );
}
