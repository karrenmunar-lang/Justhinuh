import type { EmblemKind } from '../data/gatsbyCast';

interface CharacterEmblemProps {
  kind: EmblemKind;
  className?: string;
}

export function CharacterEmblem({ kind, className = 'w-14 h-14' }: CharacterEmblemProps) {
  const commonProps = {
    viewBox: '0 0 64 64',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.35,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true as const,
  };

  switch (kind) {
    case 'polo':
      return (
        <svg {...commonProps}>
          <circle cx="32" cy="32" r="26" strokeDasharray="2 3" opacity="0.45" />
          <path d="M22 46 L42 18" />
          <path d="M38 15 L47 21 L44 25 L35 19 Z" />
          <circle cx="24" cy="46" r="3.5" />
          <path d="M16 18 L28 18 M22 14 L22 22" opacity="0.6" />
        </svg>
      );
    case 'golf':
      return (
        <svg {...commonProps}>
          <circle cx="32" cy="32" r="26" strokeDasharray="2 3" opacity="0.45" />
          <path d="M26 16 V48" />
          <path d="M26 16 L43 22 L26 28 Z" />
          <circle cx="38" cy="46" r="4" />
          <path d="M18 48 H46" />
        </svg>
      );
    case 'pearl':
      return (
        <svg {...commonProps}>
          <circle cx="32" cy="32" r="26" strokeDasharray="2 3" opacity="0.45" />
          <path d="M16 24 C20 42, 44 42, 48 24" />
          <circle cx="20" cy="32" r="2.2" />
          <circle cx="26" cy="37" r="2.5" />
          <circle cx="32" cy="39" r="3" />
          <circle cx="38" cy="37" r="2.5" />
          <circle cx="44" cy="32" r="2.2" />
          <path d="M26 20 L32 14 L38 20 L32 26 Z" />
        </svg>
      );
    case 'wrench':
      return (
        <svg {...commonProps}>
          <circle cx="32" cy="32" r="26" strokeDasharray="2 3" opacity="0.45" />
          <path d="M22 44 L40 26" />
          <path d="M38 18 A7 7 0 1 0 46 26 L41 24 L40 20 Z" />
          <circle cx="21" cy="45" r="3" />
          <path d="M16 49 H48" opacity="0.5" />
        </svg>
      );
    case 'cufflinks':
      return (
        <svg {...commonProps}>
          <circle cx="32" cy="32" r="26" strokeDasharray="2 3" opacity="0.45" />
          <rect x="17" y="24" width="12" height="16" rx="3" />
          <rect x="35" y="24" width="12" height="16" rx="3" />
          <path d="M29 32 H35" />
          <path d="M21 29 V35 M25 29 V35 M39 29 V35 M43 29 V35" opacity="0.65" />
        </svg>
      );
    case 'compass':
      return (
        <svg {...commonProps}>
          <circle cx="32" cy="32" r="26" strokeDasharray="2 3" opacity="0.45" />
          <circle cx="32" cy="34" r="14" />
          <path d="M32 14 V20" />
          <path d="M29 14 H35" />
          <polygon points="32,23 36,34 32,45 28,34" />
          <circle cx="32" cy="34" r="2" />
        </svg>
      );
    case 'greenlight':
      return (
        <svg {...commonProps}>
          <circle cx="32" cy="32" r="26" strokeDasharray="2 3" opacity="0.45" />
          <path d="M28 48 L30 26 H34 L36 48 Z" />
          <circle cx="32" cy="21" r="4.5" />
          <path d="M32 11 V14 M22 15 L25 17 M42 15 L39 17 M19 23 H23 M41 23 H45" />
          <path d="M16 48 H48" />
        </svg>
      );
    case 'orchid':
      return (
        <svg {...commonProps}>
          <circle cx="32" cy="32" r="26" strokeDasharray="2 3" opacity="0.45" />
          <path d="M32 16 C37 22, 37 28, 32 32 C27 28, 27 22, 32 16 Z" />
          <path d="M18 28 C24 26, 29 29, 32 32 C27 35, 22 34, 18 28 Z" />
          <path d="M46 28 C40 26, 35 29, 32 32 C37 35, 42 34, 46 28 Z" />
          <path d="M24 44 C26 38, 29 35, 32 32 C35 35, 38 38, 40 44 C35 42, 29 42, 24 44 Z" />
          <circle cx="32" cy="32" r="2.2" />
        </svg>
      );
    case 'manuscript':
    default:
      return (
        <svg {...commonProps}>
          <circle cx="32" cy="32" r="26" strokeDasharray="2 3" opacity="0.45" />
          <rect x="20" y="16" width="24" height="32" rx="1.5" />
          <path d="M25 23 H39 M25 29 H39 M25 35 H35 M25 41 H32" />
        </svg>
      );
  }
}
