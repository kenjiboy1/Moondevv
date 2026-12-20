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
      className="relative z-40 overflow-hidden border-b border-[#3f2230]/80 bg-gradient-to-r from-[#241017] via-[#171226] to-[#0f211b] text-[#F4F4F5]"
    >
      {/* Subtle festive shimmer top hairline */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F59E0B]/55 to-transparent"
        aria-hidden="true"
      />

      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center text-xs sm:text-[13px]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#FDE68A]">
            <Gift className="h-3.5 w-3.5 text-[#F87171]" />
            <span>Kerstactie</span>
          </span>

          <span className="text-[#52525B]" aria-hidden="true">·</span>

          <span className="text-[#E4E4E7]">
            <strong className="font-semibold text-white">
              {CHRISTMAS_SALE.percent}% korting
            </strong>{' '}
            op alle producten (code{' '}
            <span className="rounded border border-[#F59E0B]/35 bg-[#F59E0B]/12 px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-wide text-[#FDE68A]">
              {CHRISTMAS_SALE.code}
            </span>
            , automatisch verrekend t/m {CHRISTMAS_SALE.endDate})
          </span>

          <button
            type="button"
            onClick={() => onNavigate('remakes')}
            className="inline-flex items-center gap-1 font-semibold text-[#86EFAC] transition-colors hover:text-[#BBF7D0] whitespace-nowrap"
          >
            <span>Bekijk remakes</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#A1A1AA] transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Sluit kerstmelding"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Subtle corner snowflakes */}
      <Snowflake
        className="pointer-events-none absolute left-3 top-1/2 hidden h-3.5 w-3.5 -translate-y-1/2 text-[#E0E7FF]/30 md:block xmas-twinkle"
        aria-hidden="true"
      />
      <Snowflake
        className="pointer-events-none absolute right-12 top-1/2 hidden h-3.5 w-3.5 -translate-y-1/2 text-[#A7F3D0]/30 md:block xmas-twinkle-delayed"
        aria-hidden="true"
      />
    </div>
  );
}
