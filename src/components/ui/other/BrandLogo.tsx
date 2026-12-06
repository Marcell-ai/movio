"use client";

import Link from "next/link";
import { Saira } from "@/utils/fonts";
import { cn } from "@/utils/helpers";

export interface BrandLogoProps {
  animate?: boolean;
  className?: string;
}

const BrandLogo: React.FC<BrandLogoProps> = ({ animate = false, className }) => {
  return (
    <Link href="/" className="group">
      <span
        className={cn(
          "flex items-center text-2xl font-black tracking-tight text-[#e50914] md:text-3xl",
          "transition-transform group-hover:scale-[1.03]",
          {
            "animate-shine": animate,
          },
          Saira.className,
          className,
        )}
      >
        Movio
      </span>
    </Link>
  );
};

export default BrandLogo;
