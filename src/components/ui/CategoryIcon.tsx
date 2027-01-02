import {
  Activity,
  Cog,
  Cpu,
  Droplets,
  Fan,
  Filter,
  Flame,
  Gauge,
  GitBranch,
  Layers,
  Package,
  Plane,
  PlugZap,
  Radar,
  Shield,
  SlidersHorizontal,
  Wind,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

interface CategoryVisualTheme {
  Icon: LucideIcon;
  accentClass: string;
  bgClass: string;
  ringClass: string;
}

const THEME_RULES: Array<{ match: RegExp; theme: CategoryVisualTheme }> = [
  {
    match: /turbine|rotor|blade|nozzle|hot[- ]?gas|lm\d+|sgt|frame|alstom|ansaldo/i,
    theme: {
      Icon: Fan,
      accentClass: 'text-sky-700',
      bgClass: 'from-sky-50 via-cyan-50/60 to-slate-50',
      ringClass: 'ring-sky-200/80',
    },
  },
  {
    match: /combust|fuel|inject|burner/i,
    theme: {
      Icon: Flame,
      accentClass: 'text-amber-700',
      bgClass: 'from-amber-50 via-orange-50/60 to-slate-50',
      ringClass: 'ring-amber-200/80',
    },
  },
  {
    match: /valve|actuator|servo|regulator/i,
    theme: {
      Icon: SlidersHorizontal,
      accentClass: 'text-teal-700',
      bgClass: 'from-teal-50 via-emerald-50/60 to-slate-50',
      ringClass: 'ring-teal-200/80',
    },
  },
  {
    match: /compressor|pump|hydraulic|fluid|lube|oil/i,
    theme: {
      Icon: Droplets,
      accentClass: 'text-cyan-700',
      bgClass: 'from-cyan-50 via-sky-50/60 to-slate-50',
      ringClass: 'ring-cyan-200/80',
    },
  },
  {
    match: /control|automation|plc|speedtronic|mark|module|processor/i,
    theme: {
      Icon: Cpu,
      accentClass: 'text-indigo-700',
      bgClass: 'from-indigo-50 via-blue-50/60 to-slate-50',
      ringClass: 'ring-indigo-200/80',
    },
  },
  {
    match: /electrical|motor|generator|power|cable|battery|wiring/i,
    theme: {
      Icon: PlugZap,
      accentClass: 'text-violet-700',
      bgClass: 'from-violet-50 via-indigo-50/60 to-slate-50',
      ringClass: 'ring-violet-200/80',
    },
  },
  {
    match: /instrument|sensor|probe|transducer|gauge|meter|bently|analyzer|calibration/i,
    theme: {
      Icon: Gauge,
      accentClass: 'text-emerald-700',
      bgClass: 'from-emerald-50 via-teal-50/60 to-slate-50',
      ringClass: 'ring-emerald-200/80',
    },
  },
  {
    match: /monitor|vibrat|diagnostic|oscilloscope|tester|simulator/i,
    theme: {
      Icon: Activity,
      accentClass: 'text-rose-700',
      bgClass: 'from-rose-50 via-pink-50/60 to-slate-50',
      ringClass: 'ring-rose-200/80',
    },
  },
  {
    match: /seal|filter|gasket|o-ring|consumable|element/i,
    theme: {
      Icon: Filter,
      accentClass: 'text-slate-700',
      bgClass: 'from-slate-100 via-zinc-50 to-slate-50',
      ringClass: 'ring-slate-300/80',
    },
  },
  {
    match: /bearing|gear|transmission|coupling|shaft|drive|mechanical/i,
    theme: {
      Icon: Cog,
      accentClass: 'text-blue-700',
      bgClass: 'from-blue-50 via-slate-50 to-sky-50/60',
      ringClass: 'ring-blue-200/80',
    },
  },
  {
    match: /pipe|piping|fitting|flange|manifold|tube|hose/i,
    theme: {
      Icon: GitBranch,
      accentClass: 'text-teal-800',
      bgClass: 'from-teal-50 via-slate-50 to-cyan-50/50',
      ringClass: 'ring-teal-200/80',
    },
  },
  {
    match: /avionics|aircraft|aerospace|air-data|altimeter|antenna|ads-b/i,
    theme: {
      Icon: Plane,
      accentClass: 'text-sky-800',
      bgClass: 'from-sky-50 via-indigo-50/50 to-slate-50',
      ringClass: 'ring-sky-200/80',
    },
  },
  {
    match: /air|inlet|vent|environmental|pneumatic/i,
    theme: {
      Icon: Wind,
      accentClass: 'text-cyan-800',
      bgClass: 'from-cyan-50 via-teal-50/40 to-slate-50',
      ringClass: 'ring-cyan-200/80',
    },
  },
  {
    match: /radar|comms|radio|telemetry|ate|autopilot/i,
    theme: {
      Icon: Radar,
      accentClass: 'text-indigo-800',
      bgClass: 'from-indigo-50 via-slate-50 to-blue-50/60',
      ringClass: 'ring-indigo-200/80',
    },
  },
  {
    match: /defense|military|safety|shield|protection/i,
    theme: {
      Icon: Shield,
      accentClass: 'text-slate-800',
      bgClass: 'from-slate-100 via-blue-50/40 to-slate-50',
      ringClass: 'ring-slate-300/80',
    },
  },
  {
    match: /tool|kit|maintenance|repair|service|hardware/i,
    theme: {
      Icon: Wrench,
      accentClass: 'text-orange-700',
      bgClass: 'from-orange-50 via-amber-50/50 to-slate-50',
      ringClass: 'ring-orange-200/80',
    },
  },
];

const DEFAULT_THEME: CategoryVisualTheme = {
  Icon: Package,
  accentClass: 'text-accent',
  bgClass: 'from-slate-50 via-sky-50/50 to-slate-50',
  ringClass: 'ring-border',
};

export function getCategoryVisualTheme(nameOrSlug: string): CategoryVisualTheme {
  const input = (nameOrSlug || '').trim();
  for (const rule of THEME_RULES) {
    if (rule.match.test(input)) return rule.theme;
  }
  return DEFAULT_THEME;
}

interface CategoryIconPanelProps {
  category: string;
  label?: string;
  badge?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Crisp, zero-layout-shift SVG visual panel replacing stock raster images
 * on product cards, category cards, and product detail pages.
 */
export function CategoryIconPanel({
  category,
  label,
  badge,
  size = 'md',
  className = '',
}: CategoryIconPanelProps) {
  const { Icon, accentClass, bgClass, ringClass } = getCategoryVisualTheme(category);

  const heightClass = size === 'sm' ? 'h-28' : size === 'lg' ? 'h-64' : 'h-36';
  const iconBoxClass = size === 'sm' ? 'h-12 w-12 rounded-xl' : size === 'lg' ? 'h-24 w-24 rounded-3xl' : 'h-16 w-16 rounded-2xl';
  const iconSize = size === 'sm' ? 24 : size === 'lg' ? 46 : 30;

  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-gradient-to-br ${bgClass} ${heightClass} ${className}`}
    >
      {/* Subtle geometric engineering grid SVG background */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.28]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${size}`}
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.6" className="text-slate-400" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${size})`} />
      </svg>

      {/* Soft radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/70 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-accent/10 blur-2xl"
      />

      {badge && (
        <span className="absolute right-3 top-3 z-10 inline-flex items-center rounded-full border border-white/80 bg-white/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-primary shadow-sm backdrop-blur-sm">
          {badge}
        </span>
      )}

      <div
        className={`relative z-10 flex items-center justify-center bg-white/90 shadow-sm ring-1 ${ringClass} transition-transform duration-300 group-hover:scale-110 ${iconBoxClass}`}
      >
        <Icon size={iconSize} className={accentClass} strokeWidth={1.6} aria-hidden="true" />
      </div>

      {label && (
        <span className="relative z-10 mt-2.5 max-w-[85%] truncate rounded-full bg-white/80 px-2.5 py-0.5 font-mono text-[10px] font-medium text-muted backdrop-blur-sm">
          {label}
        </span>
      )}
    </div>
  );
}

/** Inline standalone SVG icon for compact pills or list headers. */
export function CategoryGlyph({ category, size = 18, className = '' }: { category: string; size?: number; className?: string }) {
  const { Icon, accentClass } = getCategoryVisualTheme(category);
  return <Icon size={size} className={`${accentClass} ${className}`} strokeWidth={1.75} aria-hidden="true" />;
}

interface ProductIconPanelProps {
  badge?: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Single uniform engineering-part SVG panel used across ALL product cards
 * and product detail pages (intentionally distinct from category-specific icons).
 */
export function ProductIconPanel({
  badge,
  label,
  size = 'md',
  className = '',
}: ProductIconPanelProps) {
  const heightClass = size === 'sm' ? 'h-28' : size === 'lg' ? 'h-64' : 'h-36';
  const svgSize = size === 'sm' ? 46 : size === 'lg' ? 112 : 62;

  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-border/80 bg-gradient-to-br from-slate-50 via-background to-slate-100/70 ${heightClass} ${className}`}
    >
      {/* Subtle diagonal dot-grid background */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`prod-dots-${size}`} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.9" fill="currentColor" className="text-slate-400" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#prod-dots-${size})`} />
      </svg>

      {badge && (
        <span className="absolute right-3 top-3 z-10 inline-flex max-w-[65%] truncate items-center rounded-md border border-border bg-white/95 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary shadow-sm">
          {badge}
        </span>
      )}

      {/* Uniform isometric spare-part SVG emblem */}
      <div className="relative z-10 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="text-primary"
        >
          <path
            d="M32 6L54 18.5V45.5L32 58L10 45.5V18.5L32 6Z"
            fill="white"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M10 18.5L32 31L54 18.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M32 31V58" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M21 12.25L43 24.75"
            stroke="#0f766e"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="32" cy="31" r="4.5" fill="#0f766e" fillOpacity="0.15" stroke="#0f766e" strokeWidth="2" />
        </svg>
      </div>

      {label && (
        <span className="relative z-10 mt-2 max-w-[85%] truncate rounded-md border border-border/70 bg-white/85 px-2 py-0.5 font-mono text-[10px] font-medium text-muted">
          {label}
        </span>
      )}
    </div>
  );
}
