import { ArrowRight, Gift, Snowflake, X } from 'lucide-react';
import { PageRoute } from '../types/moondev';
import { CHRISTMAS_SALE } from '../utils/christmasSale';

interface ChristmasBannerProps {
  onNavigate: (route: PageRoute) => void;
  onDismiss: () => void;
}

export function ChristmasBanner({ onNavigate, onDismiss }: ChristmasBannerProps) {
  if (!CHRISTMAS_SALE.enabled) return null;

  return (
    <div
      role="region"
      aria-label="Kerstaanbieding"
      className="relative z-30 overflow-hidden border-b border-[#2a2438]/90 bg-[#0f0e16]/88 backdrop-blur-md text-[#F4F4F5]"
    >
      {/* Subtle purple bottom glow matching MoonDev brand accent */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/55 to-transparent"
        aria-hidden="true"
      />

      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-center text-xs sm:text-[13px]">
          <span className="inline-flex items-center gap-2 font-semibold text-[#F4F4F5]">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#8B5CF6]/45 bg-[#8B5CF6]/18 text-[#C4B5FD] shadow-[0_0_12px_rgba(139,92,246,0.28)]">
              <Gift className="h-3.5 w-3.5" strokeWidth={2.1} />
            </span>
            <span className="text-[#DDD6FE]">Kerstactie</span>
          </span>

          <span className="text-[#52525B]" aria-hidden="true">·</span>

          <span className="text-[#D4D4D8]">
            <strong className="font-semibold text-[#F4F4F5]">
              {CHRISTMAS_SALE.percent}% korting
            </strong>{' '}
            op alle producten (code{' '}
            <span className="rounded-md border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-wide text-[#DDD6FE]">
              {CHRISTMAS_SALE.code}
            </span>
            , automatisch verrekend t/m {CHRISTMAS_SALE.endDate})
          </span>

          <button
            type="button"
            onClick={() => onNavigate('remakes')}
            className="inline-flex items-center gap-1 font-semibold text-[#A78BFA] transition-colors hover:text-[#DDD6FE] whitespace-nowrap"
          >
            <span>Bekijk remakes</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#8E8E98] transition-colors hover:bg-[#8B5CF6]/15 hover:text-[#F4F4F5]"
          aria-label="Sluit kerstmelding"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Subtle purple-tinted corner snowflakes */}
      <Snowflake
        className="pointer-events-none absolute left-4 top-1/2 hidden h-3.5 w-3.5 -translate-y-1/2 text-[#A78BFA]/35 md:block xmas-twinkle"
        aria-hidden="true"
      />
      <Snowflake
        className="pointer-events-none absolute right-14 top-1/2 hidden h-3.5 w-3.5 -translate-y-1/2 text-[#C4B5FD]/35 md:block xmas-twinkle-delayed"
        aria-hidden="true"
      />
    </div>
  );
}
