import React from 'react';

interface FoodwiseLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

export function FoodwiseLogo({ className = "", size = 45, showText = false }: FoodwiseLogoProps) {
  // SVG drawing representing the FoodWise Family Shield Logo with complete precision.
  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 120 120" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <defs>
          {/* Gradients matching the provided logo image */}
          <linearGradient id="shieldGrad" x1="10" y1="15" x2="110" y2="95" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#005db2" />
            <stop offset="35%" stopColor="#00a7b5" />
            <stop offset="70%" stopColor="#0fbc7f" />
            <stop offset="100%" stopColor="#87d33b" />
          </linearGradient>
          
          <linearGradient id="parentBlue" x1="30" y1="20" x2="60" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#005cac" />
          </linearGradient>

          <linearGradient id="parentGreen" x1="60" y1="20" x2="90" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#02989b" />
          </linearGradient>

          <linearGradient id="childOrange" x1="50" y1="40" x2="70" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffb020" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>

          <linearGradient id="checkCircleGrad" x1="70" y1="65" x2="105" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10b881" />
            <stop offset="100%" stopColor="#009c9f" />
          </linearGradient>
        </defs>

        {/* 1. Shield Outline */}
        <path 
          d="M 60 12 C 85 12, 103 24, 103 24 C 103 24, 100 70, 60 102 C 20 70, 17 24, 17 24 C 17 24, 35 12, 60 12 Z" 
          stroke="url(#shieldGrad)" 
          strokeWidth="4.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          fill="none" 
        />

        {/* 2. Parent Left (Blue Silhouette - Father/Guardian) */}
        {/* Head */}
        <circle cx="48" cy="38" r="9.5" fill="url(#parentBlue)" />
        {/* Body (Wraps around left chest down to child) */}
        <path 
          d="M 48 52 C 34 52, 30 70, 31 82 C 32 94, 45 101, 58 101 C 58 101, 57 88, 48 80 C 40 72, 42 61, 48 57 Z" 
          fill="url(#parentBlue)" 
        />

        {/* 3. Parent Right (Green Silhouette - Mother/Guardian with Hair Bun) */}
        {/* Bun on hair */}
        <circle cx="80" cy="33" r="4.5" fill="url(#parentGreen)" />
        {/* Head */}
        <circle cx="73" cy="41" r="9" fill="url(#parentGreen)" />
        {/* Body */}
        <path 
          d="M 73 54 C 85 54, 88 70, 87 81 C 86 92, 75 97, 60 101 C 60 101, 62 89, 70 81 C 78 73, 76 62, 73 58 Z" 
          fill="url(#parentGreen)" 
        />

        {/* 4. Child/Infant (Orange Silhouette in the core center) */}
        {/* Child Head */}
        <circle cx="60" cy="54" r="6.5" fill="url(#childOrange)" />
        {/* Child Body */}
        <circle cx="60" cy="72" r="10" fill="url(#childOrange)" />

        {/* 5. Verified Safety Mark (Check Circle at bottom-right overlap) */}
        {/* White backing for contrast */}
        <circle cx="89" cy="78" r="14.5" fill="white" />
        {/* Outer Ring */}
        <circle cx="89" cy="78" r="11.5" stroke="url(#checkCircleGrad)" strokeWidth="3" fill="none" />
        {/* Tick Mark */}
        <path 
          d="M 83 77 L 87 81 L 95 73" 
          stroke="url(#checkCircleGrad)" 
          strokeWidth="3.2" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          fill="none" 
        />
      </svg>

      {/* Styled text matching the logo lettering */}
      {showText && (
        <span className="hidden min-[400px]:flex items-center text-lg sm:text-xl tracking-tight leading-none text-zinc-900 dark:text-zinc-100 font-sans">
          {/* F O O D */}
          <span className="font-extrabold text-[#003B73] dark:text-sky-400">FO</span>
          {/* Signature Fork inside negative space O */}
          <span className="relative w-6 h-6 inline-flex items-center justify-center -mx-0.5">
            <svg viewBox="0 0 100 100" className="w-[21px] h-[21px] fill-[#003B73] dark:fill-sky-400">
              <circle cx="50" cy="50" r="42" className="stroke-[#003B73] dark:stroke-sky-400" strokeWidth="15" fill="none" />
              {/* Vertical fork inside */}
              <path 
                d="M 50 25 L 50 75 M 43 25 L 43 45 C 43 51, 57 51, 57 45 L 57 25 M 50 25 L 50 45" 
                stroke="white" 
                strokeWidth="7" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />
            </svg>
          </span>
          <span className="font-extrabold text-[#003B73] dark:text-sky-400">D</span>
          {/* W I S E */}
          <span className="font-extrabold bg-gradient-to-r from-[#009da1] to-[#11b981] bg-clip-text text-transparent ml-0.5">
            WISE
          </span>
        </span>
      )}
    </div>
  );
}
