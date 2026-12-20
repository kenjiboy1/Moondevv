import { useState } from 'react';
import { Crown, Menu, ShoppingCart, X } from 'lucide-react';
import { DiscordUserProfile, PageRoute } from '../types/moondev';
import { MoonDevLogo } from './MoonDevLogo';
import { DiscordIcon } from './DiscordIcon';

interface NavbarProps {
  route: PageRoute;
  cartCount: number;
  user: DiscordUserProfile | null;
  onNavigate: (route: PageRoute) => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'scripts', label: 'Scripts' },
  { id: 'remakes', label: 'Remakes' },
  { id: 'docs', label: 'Docs' },
  { id: 'terms', label: 'Terms' },
];

export function Navbar({
  route,
  cartCount,
  user,
  onNavigate,
  onOpenCart,
  onOpenAccount,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (target: PageRoute) => {
    onNavigate(target);
    setMobileOpen(false);
  };

  return (
    <header className="relative z-40 border-b border-[#232329]/90 bg-[#09090B]/82 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-line brand mark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-[#F4F4F5] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2a2a33] bg-[#111114]/90 p-1">
            <MoonDevLogo className="h-full w-full" />
          </span>
          <span className="text-[15px] font-bold tracking-[0.06em]">MOONDEV</span>
        </button>

        {/* Zone 2: 5 single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Hoofdnavigatie">
          {NAV_ITEMS.map((item) => {
            const active =
              route === item.id ||
              (item.id === 'scripts' && route === 'script-detail');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#F4F4F5]'
                    : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#8B5CF6]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Discord profile/login + Winkelwagen */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenAccount}
            className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              user?.isOwner
                ? 'border-[#8B5CF6]/60 bg-[#8B5CF6]/12 text-[#F4F4F5] hover:border-[#8B5CF6] hover:bg-[#8B5CF6]/20'
                : 'border-[#2a2a36] bg-[#111114]/90 text-[#E4E4E7] hover:border-[#3e3e4d] hover:bg-[#17171e]'
            }`}
            aria-label={user ? `Discord account: ${user.globalName}` : 'Inloggen met Discord'}
          >
            {user ? (
              <>
                <img
                  src={user.avatarUrl}
                  alt={user.globalName}
                  referrerPolicy="no-referrer"
                  className={`h-6 w-6 rounded-full object-cover ${
                    user.isOwner ? 'ring-1 ring-[#A78BFA]' : ''
                  }`}
                />
                <span className="max-w-[96px] sm:max-w-[130px] truncate text-[13px] font-semibold text-[#F4F4F5]">
                  {user.globalName}
                </span>
                {user.isOwner && (
                  <span className="hidden lg:inline-flex items-center gap-1 text-[11px] font-semibold text-[#FDE68A]">
                    <Crown className="h-3 w-3 text-[#FBBF24]" strokeWidth={2.2} />
                    <span>Owner</span>
                  </span>
                )}
              </>
            ) : (
              <>
                <DiscordIcon className="h-[18px] w-[18px] text-[#A78BFA]" />
                <span className="hidden sm:inline">Inloggen</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED] whitespace-nowrap shrink-0"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Winkelwagen</span>
            {cartCount > 0 && (
              <span className="font-mono text-xs tabular-nums opacity-95">
                ({cartCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#232329] bg-[#111114] text-[#D4D4D8] md:hidden"
            aria-label={mobileOpen ? 'Menu sluiten' : 'Menu openen'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Subtle Christmas micro-lights along the header edge */}
      <div
        className="pointer-events-none relative mx-auto flex h-0 max-w-[1200px] items-center justify-between px-6"
        aria-hidden="true"
      >
        {[
          { cls: 'bg-[#EF4444] shadow-[0_0_6px_#EF4444] xmas-bulb-a' },
          { cls: 'bg-[#FBBF24] shadow-[0_0_6px_#FBBF24] xmas-bulb-b' },
          { cls: 'bg-[#22C55E] shadow-[0_0_6px_#22C55E] xmas-bulb-c' },
          { cls: 'bg-[#A78BFA] shadow-[0_0_6px_#A78BFA] xmas-bulb-a' },
          { cls: 'bg-[#EF4444] shadow-[0_0_6px_#EF4444] xmas-bulb-b' },
          { cls: 'bg-[#22C55E] shadow-[0_0_6px_#22C55E] xmas-bulb-c' },
          { cls: 'bg-[#FBBF24] shadow-[0_0_6px_#FBBF24] xmas-bulb-a' },
          { cls: 'bg-[#A78BFA] shadow-[0_0_6px_#A78BFA] xmas-bulb-b' },
          { cls: 'bg-[#EF4444] shadow-[0_0_6px_#EF4444] xmas-bulb-c' },
          { cls: 'bg-[#22C55E] shadow-[0_0_6px_#22C55E] xmas-bulb-a' },
          { cls: 'bg-[#FBBF24] shadow-[0_0_6px_#FBBF24] xmas-bulb-b' },
          { cls: 'bg-[#EF4444] shadow-[0_0_6px_#EF4444] xmas-bulb-c' },
        ].map((bulb, i) => (
          <span
            key={i}
            className={`h-1.5 w-1.5 -translate-y-px rounded-full opacity-80 ${
              i % 2 === 1 ? 'hidden sm:block' : 'block'
            } ${bulb.cls}`}
          />
        ))}
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-[#232329] bg-[#0D0D10]/95 backdrop-blur-md px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobiele navigatie">
            {[...NAV_ITEMS, { id: 'status' as PageRoute, label: 'Systeemstatus' }].map((item) => {
              const active =
                route === item.id ||
                (item.id === 'scripts' && route === 'script-detail');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex h-11 items-center rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#18181f] text-[#F4F4F5]'
                      : 'text-[#A1A1AA] hover:bg-[#141418] hover:text-[#F4F4F5]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
