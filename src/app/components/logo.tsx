"use client";

import React from "react";
import Image from "next/image";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

export function Logo({
  className = "",
  showText = true,
  size = "md",
}: LogoProps) {
  const iconHeights = {
    sm: 28,
    md: 36,
    lg: 48,
  };

  const textHeights = {
    sm: 18,
    md: 24,
    lg: 32,
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Icon Image: public/echo-logo.png */}
      <div className="relative flex items-center justify-center shrink-0">
        <Image
          src="/echo-logo.png"
          alt="Echo Logo"
          width={iconHeights[size]}
          height={iconHeights[size]}
          priority
          className="object-contain w-auto"
          style={{ height: `${iconHeights[size]}px` }}
        />
      </div>

      {/* Brand Text Image: public/echo-text.png */}
      {showText && (
        <div className="relative flex items-center shrink-0">
          <Image
            src="/echo-text.png"
            alt="ECHO"
            width={textHeights[size] * 3.5}
            height={textHeights[size]}
            priority
            className="object-contain w-auto brightness-110"
            style={{ height: `${textHeights[size]}px` }}
          />
        </div>
      )}
    </div>
  );
}
