import { useEffect, useState } from 'react';
import { ArrowUpRight, Star } from 'lucide-react';
import { DiscordIcon } from './DiscordIcon';
import { PREVIEW_REVIEWS } from './ReviewsMarquee';

export function HeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PREVIEW_REVIEWS.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, []);

  const averageRating =
    PREVIEW_REVIEWS.reduce((sum, r) => sum + r.rating, 0) / PREVIEW_REVIEWS.length;
  const formattedRating = averageRating.toFixed(1).replace('.', ',');
  const activeReview = PREVIEW_REVIEWS[activeIndex];

  return (
    <div className="relative p-4 text-center sm:p-6">
      <div className="relative flex flex-col items-center">
        {/* Floating transparent MoonDev logo inside slow orbiting accent arc (no black box) */}
        <div className="relative flex h-32 w-32 items-center justify-center">
          <div
            aria-hidden="true"
            className="hero-orbit absolute inset-0 rounded-full border border-[#8B5CF6]/25"
            style={{
              borderTopColor: 'rgba(167, 139, 250, 0.9)',
              borderRightColor: 'rgba(139, 92, 246, 0.3)',
            }}
          />
          <img
            src="/assets/aistudio/IMG_7438_cca65bf6.png"
            alt="MoonDev"
            className="hero-float h-20 w-20 object-contain drop-shadow-[0_0_24px_rgba(139,92,246,0.55)]"
          />
        </div>

        {/* Animated review stars */}
        <div
          className="mt-7 flex items-center gap-1.5"
          aria-label={`Gemiddeld ${formattedRating} van 5 sterren`}
        >
          {Array.from({ length: 5 }).map((_, idx) => (
            <Star
              key={idx}
              style={{ animationDelay: `${idx * 0.16}s` }}
              className="hero-star-wave h-6 w-6 fill-[#FDE68A] text-[#FDE68A]"
            />
          ))}
        </div>

        <p className="mt-3 font-mono text-2xl font-bold tracking-tight text-[#F4F4F5] tabular-nums drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
          {formattedRating} <span className="text-base font-medium text-[#A1A1AA]">/ 5</span>
        </p>

        {/* Rotating quote preview */}
        <div
          key={activeReview.id}
          className="hero-quote-in mt-5 min-h-[84px] max-w-sm"
        >
          <p className="text-sm leading-[1.6] text-[#F4F4F5] drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
            &ldquo;{activeReview.text}&rdquo;
          </p>
          <p className="mt-2.5 text-xs text-[#C4C4CC] drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
            <span className="font-semibold text-[#F4F4F5]">{activeReview.name}</span>
            <span className="mx-1.5 text-[#71717A]" aria-hidden="true">·</span>
            <span>{activeReview.product}</span>
          </p>
        </div>

        {/* Subtle review indicator dots */}
        <div className="mt-4 flex items-center gap-1.5" aria-label="Kies een recensie">
          {PREVIEW_REVIEWS.map((review, idx) => (
            <button
              key={review.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Toon recensie ${idx + 1} van ${PREVIEW_REVIEWS.length}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? 'w-5 bg-[#A78BFA]'
                  : 'w-1.5 bg-white/30 hover:bg-white/55'
              }`}
            />
          ))}
        </div>

        {/* Discord callout link — crisp & clearly visible */}
        <div className="mt-7">
          <a
            href="https://discord.gg/moondev"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-2.5 rounded-xl border border-[#8B5CF6]/55 bg-[#8B5CF6]/18 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:border-[#A78BFA] hover:bg-[#8B5CF6]/30 shadow-[0_4px_20px_rgba(0,0,0,0.35)]"
          >
            <DiscordIcon className="h-[18px] w-[18px] text-[#DDD6FE] transition-colors group-hover:text-white" />
            <span>discord.gg/moondev</span>
            <ArrowUpRight className="h-4 w-4 text-[#DDD6FE] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
          </a>
        </div>
      </div>
    </div>
  );
}
