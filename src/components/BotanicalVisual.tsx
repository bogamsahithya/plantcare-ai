import { useState } from 'react';
import { Leaf } from 'lucide-react';
import type { SpecimenPattern } from '../types/plant';

interface BotanicalImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function BotanicalImage({ src, alt, className = '', fallbackTitle }: BotanicalImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#ecf4ef] via-[#f4f7f4] to-[#e5ece7] text-[#1b6b45] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-8 h-8 opacity-65 mb-2" strokeWidth={1.6} />
        {fallbackTitle && (
          <span className="text-xs font-medium text-[#3b5244] px-3 text-center">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

interface SpecimenDiagramProps {
  pattern: SpecimenPattern;
  className?: string;
  label: string;
}

/**
 * Clean inline SVG botanical symptom diagram used for reference library entries
 * that do not have a generated macro photograph.
 */
export function SpecimenDiagram({ pattern, className = '', label }: SpecimenDiagramProps) {
  const palette: Record<SpecimenPattern, { bg: string; leaf: string; vein: string }> = {
    healthy: { bg: '#eef5f0', leaf: '#2f7d4d', vein: '#78b88e' },
    concentric: { bg: '#f3f2ec', leaf: '#4b7a42', vein: '#83a877' },
    water_soaked: { bg: '#eff1ec', leaf: '#4c7344', vein: '#85a67b' },
    mold: { bg: '#f2f3ed', leaf: '#5e8245', vein: '#96b37f' },
    scab: { bg: '#f3f2ee', leaf: '#4f7a4a', vein: '#87ab82' },
    rot: { bg: '#f4efee', leaf: '#4c7046', vein: '#819f7c' },
    rust: { bg: '#f5f1ec', leaf: '#437541', vein: '#7ea87b' },
    powdery: { bg: '#f1f4f2', leaf: '#547f56', vein: '#8fb491' },
    bacterial: { bg: '#f2f3ee', leaf: '#4b7843', vein: '#82aa79' },
  };

  const c = palette[pattern];

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundColor: c.bg }}
      role="img"
      aria-label={`${label} symptom diagram`}
    >
      <svg viewBox="0 0 240 160" className="w-full h-full max-w-[260px]" aria-hidden="true">
        {/* Subtle botanical measurement grid */}
        <g stroke="#d5ddd6" strokeWidth="0.6" opacity="0.55">
          <line x1="40" y1="20" x2="200" y2="20" />
          <line x1="40" y1="80" x2="200" y2="80" />
          <line x1="40" y1="140" x2="200" y2="140" />
          <line x1="120" y1="12" x2="120" y2="148" />
        </g>

        {/* Stylized leaf silhouette */}
        <path
          d="M120 132 C120 132 76 112 72 72 C68 38 98 24 120 20 C142 24 172 38 168 72 C164 112 120 132 120 132 Z"
          fill={c.leaf}
        />
        {/* Stem */}
        <path d="M120 130 L120 148" stroke={c.leaf} strokeWidth="3.5" strokeLinecap="round" />

        {/* Central & lateral veins */}
        <g stroke={c.vein} strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.85">
          <path d="M120 128 L120 26" />
          <path d="M120 106 Q100 98 86 86" />
          <path d="M120 106 Q140 98 154 86" />
          <path d="M120 82 Q98 72 82 60" />
          <path d="M120 82 Q142 72 158 60" />
          <path d="M120 58 Q104 50 94 40" />
          <path d="M120 58 Q136 50 146 40" />
        </g>

        {/* Pattern-specific pathology markers */}
        {pattern === 'concentric' && (
          <g>
            <circle cx="99" cy="70" r="11" fill="#d9c64a" opacity="0.5" />
            <circle cx="99" cy="70" r="8" fill="#5e3d21" />
            <circle cx="99" cy="70" r="5" fill="#7c5432" stroke="#3c2512" strokeWidth="1" />
            <circle cx="99" cy="70" r="2.2" fill="#462b14" />

            <circle cx="141" cy="88" r="9.5" fill="#d9c64a" opacity="0.45" />
            <circle cx="141" cy="88" r="6.5" fill="#5e3d21" />
            <circle cx="141" cy="88" r="3.6" fill="#7c5432" stroke="#3c2512" strokeWidth="0.9" />
          </g>
        )}

        {pattern === 'water_soaked' && (
          <g>
            <path d="M120 21 C138 25 162 36 164 60 C152 64 140 58 134 48 C128 38 122 30 120 21 Z" fill="#d4cf5e" opacity="0.55" />
            <path d="M128 24 C143 29 158 38 160 54 C150 56 141 50 136 42 C131 35 129 29 128 24 Z" fill="#3a2d24" opacity="0.92" />
            <path d="M78 86 C86 80 100 84 106 96 C100 106 86 108 80 98 Z" fill="#d4cf5e" opacity="0.5" />
            <path d="M81 90 C88 86 96 89 101 97 C96 103 86 104 82 96 Z" fill="#3f3126" opacity="0.9" />
          </g>
        )}

        {pattern === 'mold' && (
          <g>
            <ellipse cx="97" cy="64" rx="12" ry="8" fill="#d9cb59" opacity="0.72" />
            <ellipse cx="140" cy="78" rx="14" ry="9" fill="#d9cb59" opacity="0.68" />
            <ellipse cx="110" cy="98" rx="10" ry="7" fill="#c7c45e" opacity="0.62" />
            <ellipse cx="139" cy="78" rx="8" ry="4.5" fill="#6b7444" opacity="0.55" />
          </g>
        )}

        {pattern === 'scab' && (
          <g fill="#423d28" opacity="0.88">
            <ellipse cx="96" cy="58" rx="7" ry="6" />
            <ellipse cx="138" cy="72" rx="8.5" ry="6.5" />
            <ellipse cx="105" cy="94" rx="6.5" ry="5" />
            <circle cx="132" cy="46" r="4.5" />
            <circle cx="146" cy="98" r="4" />
          </g>
        )}

        {pattern === 'rot' && (
          <g>
            <circle cx="96" cy="70" r="8" fill="#663452" />
            <circle cx="96" cy="70" r="5" fill="#a87c52" />
            <circle cx="96" cy="70" r="1.2" fill="#2a1d17" />
            <circle cx="142" cy="60" r="7.5" fill="#663452" />
            <circle cx="142" cy="60" r="4.5" fill="#a87c52" />
            <circle cx="135" cy="96" r="8.5" fill="#5e2e49" />
            <circle cx="135" cy="96" r="5.2" fill="#9c7048" />
          </g>
        )}

        {pattern === 'rust' && (
          <g fill="#9e4d26">
            <ellipse cx="96" cy="52" rx="5" ry="2.2" transform="rotate(-12 96 52)" />
            <ellipse cx="102" cy="66" rx="5.5" ry="2.4" transform="rotate(-10 102 66)" />
            <ellipse cx="92" cy="84" rx="5" ry="2.2" transform="rotate(-15 92 84)" />
            <ellipse cx="140" cy="54" rx="5.5" ry="2.4" transform="rotate(14 140 54)" />
            <ellipse cx="146" cy="74" rx="5" ry="2.3" transform="rotate(12 146 74)" />
            <ellipse cx="138" cy="92" rx="4.5" ry="2" transform="rotate(10 138 92)" />
          </g>
        )}

        {pattern === 'powdery' && (
          <g fill="#ffffff">
            <ellipse cx="98" cy="62" rx="18" ry="13" opacity="0.62" />
            <ellipse cx="138" cy="78" rx="20" ry="15" opacity="0.58" />
            <ellipse cx="114" cy="96" rx="15" ry="11" opacity="0.55" />
            <ellipse cx="128" cy="48" rx="11" ry="8" opacity="0.5" />
          </g>
        )}

        {pattern === 'bacterial' && (
          <g>
            <circle cx="98" cy="62" r="5" fill="#d9c64a" opacity="0.65" />
            <rect x="95.5" y="59.5" width="5" height="5" rx="1" fill="#2c241b" />
            <circle cx="136" cy="56" r="4.5" fill="#d9c64a" opacity="0.6" />
            <rect x="134" y="54" width="4" height="4" rx="1" fill="#2c241b" />
            <circle cx="142" cy="88" r="5.5" fill="#d9c64a" opacity="0.62" />
            <rect x="139.5" y="85.5" width="5" height="5" rx="1" fill="#2c241b" />
            <circle cx="104" cy="96" r="4.5" fill="#d9c64a" opacity="0.6" />
            <rect x="102" y="94" width="4" height="4" rx="1" fill="#2c241b" />
            <circle cx="128" cy="74" r="3.8" fill="#d9c64a" opacity="0.55" />
            <rect x="126.5" y="72.5" width="3" height="3" rx="0.8" fill="#2c241b" />
          </g>
        )}
      </svg>
    </div>
  );
}
