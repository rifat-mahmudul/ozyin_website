import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  onDark?: boolean;
}

export function BrandLogo({
  className,
  size = "md",
  onDark = false,
}: BrandLogoProps) {
  const sizeClasses = {
    sm: "h-7 w-[108px]",
    md: "h-9 w-[136px]",
    lg: "h-11 w-[168px]",
  }[size];

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden select-none",
        onDark
          ? "rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5"
          : sizeClasses,
        className,
      )}
    >
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden",
          onDark ? sizeClasses : "h-full w-full",
        )}
      >
        <Image
          src={onDark ? "/black-logo.png" : "/logo.png"}
          alt="OZYIN"
          width={onDark ? 2400 : 669}
          height={onDark ? 1340 : 373}
          priority
          className={cn(
            "h-auto w-full object-contain",
            onDark ? "scale-[1.34]" : "scale-[1.24]",
          )}
        />
      </div>
    </div>
  );
}
