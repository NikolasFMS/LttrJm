import React from 'react';
import { motion } from 'motion/react';
import { Language } from '../types/game';

interface BrandLogoProps {
  lang: Language;
  size?: 'compact' | 'hero';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ lang, size = 'compact' }) => {
  const tileChar = lang === 'ru' ? 'Б' : 'J';

  if (size === 'hero') {
    const sideTiles = lang === 'ru' ? ['Д', 'М'] : ['L', 'M'];
    return (
      <div className="relative flex items-center justify-center w-36 h-32 mx-auto select-none">
        {/* Soft ambient tabletop glow */}
        <div
          aria-hidden="true"
          className="absolute inset-2 rounded-full bg-rose-500/15 dark:bg-rose-500/20 blur-2xl"
        />

        {/* Left fanned letter card */}
        <motion.div
          initial={{ opacity: 0, x: 14, rotate: -8 }}
          animate={{ opacity: 1, x: 0, rotate: -18 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-1.5 bottom-3 w-12 h-15 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md flex items-center justify-center font-display font-bold text-xl text-slate-700 dark:text-slate-200"
        >
          {sideTiles[0]}
        </motion.div>

        {/* Right fanned letter card */}
        <motion.div
          initial={{ opacity: 0, x: -14, rotate: 8 }}
          animate={{ opacity: 1, x: 0, rotate: 17 }}
          transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="absolute right-1.5 bottom-3 w-12 h-15 rounded-xl bg-amber-50 dark:bg-slate-800 border border-amber-200/80 dark:border-slate-700 shadow-md flex items-center justify-center font-display font-bold text-xl text-amber-700 dark:text-amber-300"
        >
          {sideTiles[1]}
        </motion.div>

        {/* Center Craft Jam Jar SVG Emblem */}
        <motion.div
          initial={{ scale: 0.88, opacity: 0, y: 8 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          whileTap={{ scale: 0.94, rotate: -3 }}
          className="relative z-10 w-26 h-26 drop-shadow-xl"
        >
          <svg viewBox="0 0 128 128" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="heroJarGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FB7185" />
                <stop offset="35%" stopColor="#E11D48" />
                <stop offset="100%" stopColor="#9F1239" />
              </linearGradient>
              <linearGradient id="heroLidGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#D97706" />
                <stop offset="50%" stopColor="#FCD34D" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
              <linearGradient id="heroTileGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#F8F4EC" />
              </linearGradient>
            </defs>

            {/* Fresh Mint Leaf */}
            <path
              d="M78 24 C89 10, 108 15, 104 30 C100 41, 85 37, 78 24 Z"
              fill="#10B981"
            />
            <path
              d="M80 25 C88 22, 95 22, 100 27"
              stroke="#065F46"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />

            {/* Golden Brass Jar Lid */}
            <rect x="33" y="21" width="62" height="15" rx="6" fill="url(#heroLidGrad)" />
            <rect x="40" y="36" width="48" height="6" rx="2.5" fill="#92400E" />

            {/* Ruby Jam Jar */}
            <rect x="20" y="42" width="88" height="76" rx="22" fill="url(#heroJarGrad)" />
            {/* Glass specular shine */}
            <path
              d="M31 54 C31 49, 36 48, 41 48"
              stroke="#FFFFFF"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.45"
              fill="none"
            />
            <rect x="29" y="60" width="5" height="32" rx="2.5" fill="#FFFFFF" opacity="0.22" />

            {/* Tilted Ivory Letter Tile Label */}
            <g transform="rotate(-6 64 81)">
              <rect
                x="39"
                y="54"
                width="50"
                height="54"
                rx="10"
                fill="#4C0519"
                opacity="0.28"
                transform="translate(2, 3)"
              />
              <rect
                x="39"
                y="54"
                width="50"
                height="54"
                rx="10"
                fill="url(#heroTileGrad)"
                stroke="#E2E8F0"
                strokeWidth="1.5"
              />
              <text
                x="64"
                y="93"
                textAnchor="middle"
                fontFamily="Fraunces, Georgia, serif"
                fontWeight="800"
                fontSize="38"
                fill="#BE123C"
              >
                {tileChar}
              </text>
              <circle cx="80" cy="64" r="3" fill="#F59E0B" />
            </g>
          </svg>
        </motion.div>
      </div>
    );
  }

  // Compact Header Icon
  return (
    <div className="w-9 h-9 shrink-0 relative flex items-center justify-center">
      <svg viewBox="0 0 64 64" className="w-9 h-9 drop-shadow-xs" aria-hidden="true">
        <defs>
          <linearGradient id="smJar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="40%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#9F1239" />
          </linearGradient>
          <linearGradient id="smLid" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#D97706" />
            <stop offset="50%" stopColor="#FCD34D" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <path d="M40 12 C46 5, 55 8, 53 16 C51 21, 43 19, 40 12 Z" fill="#10B981" />
        <rect x="17" y="10" width="30" height="8" rx="3.5" fill="url(#smLid)" />
        <rect x="21" y="18" width="22" height="3" rx="1.5" fill="#92400E" />
        <rect x="10" y="21" width="44" height="38" rx="11" fill="url(#smJar)" />
        <rect x="14.5" y="28" width="2.5" height="16" rx="1.25" fill="#FFFFFF" opacity="0.25" />
        <g transform="rotate(-6 32 40)">
          <rect x="19" y="27" width="26" height="27" rx="5.5" fill="#FFFDF9" />
          <text
            x="32"
            y="47"
            textAnchor="middle"
            fontFamily="Fraunces, Georgia, serif"
            fontWeight="800"
            fontSize="20"
            fill="#BE123C"
          >
            {tileChar}
          </text>
          <circle cx="40.5" cy="32" r="1.6" fill="#F59E0B" />
        </g>
      </svg>
    </div>
  );
};
