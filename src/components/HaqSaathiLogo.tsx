import React from "react";

interface HaqSaathiLogoProps {
  size?: number;
  className?: string;
}

export function HaqSaathiLogo({
  size = 40,
  className = "",
}: HaqSaathiLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="HaqSaathi logo"
      className={`shrink-0 drop-shadow-xs ${className}`}
    >
      <defs>
        <linearGradient
          id="haqsaathi-logo-bg"
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#haqsaathi-logo-bg)" />
      <path
        d="M32 10L49 17.5V31.5C49 42.5 41.7 51.3 32 54.5C22.3 51.3 15 42.5 15 31.5V17.5L32 10Z"
        fill="rgba(255,255,255,0.14)"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="2"
      />
      <circle cx="48" cy="16" r="5" fill="#fbbf24" />
      <text
        x="32"
        y="41"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="28"
        fontWeight="700"
      >
        ह
      </text>
    </svg>
  );
}
