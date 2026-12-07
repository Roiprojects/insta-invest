import React from "react";
import Link from "next/link";

type LogoSize = "sm" | "md" | "lg";
type LogoVariant = "default" | "dark" | "light" | "gold" | "white";

interface LogoProps {
  href?: string;
  className?: string;
  size?: LogoSize;
  variant?: LogoVariant;
  subtitle?: boolean;
}

const heightMap: Record<LogoSize, number> = {
  sm: 28,
  md: 36,
  lg: 48,
};

export default function Logo({
  href = "/",
  className = "",
  size = "md",
  variant = "default",
}: LogoProps) {
  const height = heightMap[size];
  const isOnDark = variant === "light" || variant === "gold" || variant === "white";
  const src = isOnDark ? "/logo-light.png" : "/logo.png";

  const logoContent = (
    <span
      className={`inline-flex items-center select-none ${className}`}
      aria-label="Insta Interest"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="Insta Interest"
        style={{ height, width: "auto" }}
        className="object-contain block"
      />
    </span>
  );

  if (!href) return logoContent;

  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#00875F]"
    >
      {logoContent}
    </Link>
  );
}
