import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  CreditCard,
  ExternalLink,
  Loader2,
  Lock,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { CartItem, LicenseType, PageRoute, ScriptProduct } from '../types/moondev';
import { CHRISTMAS_SALE, formatEur, getProductSalePrice } from '../utils/christmasSale';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  products: ScriptProduct[];
  onClose: () => void;
  onUpdateLicense: (scriptId: string, license: LicenseType) => void;
  onRemove: (scriptId: string) => void;
  onClear: () => void;
  onNavigate: (route: PageRoute, slug?: string) => void;
}

export function CartDrawer({
  open,
  items,
  products,
  onClose,
  onUpdateLicense,
  onRemove,
  onClear,
  onNavigate,
}: CartDrawerProps) {
  const [copiedOrder, setCopiedOrder] = useState(false);
  const [customerEmail, setCustomerEmail] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutSession, setCheckoutSession] = useState<{ url: string; sig: string } | null>(null);

  if (!open) return null;

  const enriched = items
    .map((item) => {
      const script = products.find((s) => s.id === item.scriptId);
      if (!script) return null;
      const basePrice =
        !script.singlePrice && item.license === 'opensource'
          ? script.priceOpenSource
          : script.priceEscrow;
      const unitPrice = getProductSalePrice(basePrice, script.salePrice);
      const hasCustomSalePrice =
        typeof script.salePrice === 'number' && script.salePrice < basePrice;
      return { item, script, basePrice, unitPrice, hasCustomSalePrice };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const paidCount = enriched.filter((e) => e.basePrice > 0).length;
  const hasAnyCustomSalePrice = enriched.some((e) => e.hasCustomSalePrice);
  const originalSubtotal = enriched.reduce((sum, e) => sum + e.basePrice, 0);
  const christmasSubtotal = enriched.reduce((sum, e) => sum + e.unitPrice, 0);
  const christmasSavings = Math.max(0, Math.round((originalSubtotal - christmasSubtotal) * 100) / 100);
  const discountRate = paidCount >= 3 ? 0.15 : paidCount === 2 ? 0.1 : 0;
  const discountAmount = Math.round(christmasSubtotal * discountRate * 100) / 100;
  const total = Math.max(0, Math.round((christmasSubtotal - discountAmount) * 100) / 100);
  const cartSig = `${enriched.map((e) => `${e.item.scriptId}:${e.item.license}:${e.item.framework}`).sort().join('|')}@${total.toFixed(2)}`;
  const checkoutUrl = checkoutSession?.sig === cartSig ? checkoutSession.url : null;

  const handleCopySummary = async () => {
    const lines = [
      'MoonDev Winkelwagen — Overzicht',
      '-------------------------------',
      ...enriched.map(({ script, item, unitPrice }) => {
        const isRemake = script.category === 'Remakes';
        const licenseLabel = script.singlePrice
          ? 'OG versie'
          : item.license === 'opensource'
          ? isRemake
            ? 'Unlocked'
            : 'Open Source'
          : isRemake
          ? 'Locked'
          : 'Escrow';
        return `${script.name} (${script.resourceName}) · ${licenseLabel} · ${item.framework} · ${formatEur(unitPrice)}`;
      }),
      '-------------------------------',
      christmasSavings > 0
        ? hasAnyCustomSalePrice
          ? `Kerstkorting (${CHRISTMAS_SALE.code}): -${formatEur(christmasSavings)}`
          : `Kerstkorting (${CHRISTMAS_SALE.code} · ${CHRISTMAS_SALE.percent}%): -${formatEur(christmasSavings)}`
        : null,
      discountAmount > 0 ? `Bundelkorting (${Math.round(discountRate * 100)}%): -${formatEur(discountAmount)}` : null,
      `Totaal: ${formatEur(total)}`,
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedOrder(true);
      window.setTimeout(() => setCopiedOrder(false), 2000);
    } catch {
      setCopiedOrder(false);
    }
  };

  const handleCheckout = async () => {
    setCheckoutError(null);
    setCheckoutSession(null);
    setCheckoutLoading(true);
    try {
      const resp = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: enriched.map(({ item }) => ({
            scriptId: item.scriptId,
            license: item.license,
            framework: item.framework,
          })),
          customerEmail: customerEmail.trim() || undefined,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        url?: string;
        message?: string;
        error?: string;
      };
      if (!resp.ok || !data.url || !data.url.startsWith('https://')) {
        throw new Error(
          data.message || data.error || 'Kon de betaling niet starten. Probeer het later opnieuw.'
        );
      }

      const inIframe = (() => {
        try {
          return window.self !== window.top;
        } catch {
          return true;
        }
      })();

      if (inIframe) {
        // Payment providers block framing; present a direct link to continue cleanly
        setCheckoutSession({ url: data.url, sig: cartSig });
      } else {
        window.location.assign(data.url);
      }
    } catch (err) {
      setCheckoutError(
        err instanceof Error
          ? err.message
          : 'Kon de betaling niet starten. Probeer het later opnieuw.'
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Jouw winkelwagen"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#232329] bg-[#0D0D10]"
      >
        <div className="flex items-center justify-between border-b border-[#232329] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="h-4 w-4 text-[#8B5CF6]" />
            <div>
              <h2 className="text-base font-semibold text-[#F4F4F5]">Winkelwagen</h2>
              <p className="mt-0.5 text-xs text-[#71717A]">
                {enriched.length === 0
                  ? 'Nog geen producten toegevoegd'
                  : `${enriched.length} ${enriched.length === 1 ? 'product' : 'producten'} in winkelwagen`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#232329] text-[#A1A1AA] transition-colors hover:bg-[#16161b] hover:text-[#F4F4F5]"
            aria-label="Sluit winkelwagen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {enriched.length === 0 ? (
            <div className="flex h-full flex-col items-start justify-center">
              <p className="text-sm font-medium text-[#E4E4E7]">
                Je winkelwagen is nog leeg.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#71717A]">
                Voeg scripts of remakes toe om bundelkorting te berekenen of kopieer het
                overzicht direct voor een Discord-ticket.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('scripts');
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED]"
              >
                <span>Bekijk alle scripts</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#232329]">
              {enriched.map(({ script, item, unitPrice }) => (
                <div key={script.id} className="py-5 first:pt-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      {script.imageUrl && (
                        <img
                          src={script.imageUrl}
                          alt={script.name}
                          referrerPolicy="no-referrer"
                          className="h-12 w-16 shrink-0 rounded-md border border-[#232329] object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            if (script.category === 'Remakes') {
                              onNavigate('remakes');
                            } else {
                              onNavigate('script-detail', script.slug);
                            }
                          }}
                          className="text-left text-sm font-semibold text-[#F4F4F5] transition-colors hover:text-[#C4B5FD]"
                        >
                          {script.name}
                        </button>
                        <p className="mt-1 font-mono text-xs text-[#71717A] tabular-nums">
                          {script.resourceName} · {item.framework}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(script.id)}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#71717A] transition-colors hover:bg-[#1a1a21] hover:text-[#F87171]"
                      aria-label={`Verwijder ${script.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {script.priceEscrow > 0 && (
                    <div className="mt-3 flex items-center justify-between gap-3">
                      {script.singlePrice ? (
                        <span className="rounded-md border border-[#232329] bg-[#141418] px-2.5 py-1 text-xs font-medium text-[#A1A1AA]">
                          OG versie
                        </span>
                      ) : (
                        <div className="inline-flex rounded-lg bg-[#141418] p-1 border border-[#232329]">
                          <button
                            type="button"
                            onClick={() => onUpdateLicense(script.id, 'escrow')}
                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                              item.license === 'escrow'
                                ? 'bg-[#23232c] text-[#F4F4F5]'
                                : 'text-[#71717A] hover:text-[#D4D4D8]'
                            }`}
                          >
                            {script.category === 'Remakes' ? 'Locked' : 'Escrow'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateLicense(script.id, 'opensource')}
                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                              item.license === 'opensource'
                                ? 'bg-[#23232c] text-[#F4F4F5]'
                                : 'text-[#71717A] hover:text-[#D4D4D8]'
                            }`}
                          >
                            {script.category === 'Remakes' ? 'Unlocked' : 'Open Source'}
                          </button>
                        </div>
                      )}
                      <span className="font-mono text-sm font-medium text-[#F4F4F5] tabular-nums">
                        {formatEur(unitPrice)}
                      </span>
                    </div>
                  )}
                  {script.priceEscrow === 0 && (
                    <div className="mt-2 flex justify-end">
                      <span className="font-mono text-sm font-medium text-[#22C55E]">
                        Gratis
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {enriched.length > 0 && (
          <div className="border-t border-[#232329] bg-[#111114] px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Subtotaal</span>
                <span className="font-mono tabular-nums">{formatEur(originalSubtotal)}</span>
              </div>
              {christmasSavings > 0 && (
                <div className="flex justify-between text-[#86EFAC]">
                  <span>
                    {hasAnyCustomSalePrice
                      ? `Kerstkorting (${CHRISTMAS_SALE.code})`
                      : `Kerstkorting (${CHRISTMAS_SALE.code} · ${CHRISTMAS_SALE.percent}%)`}
                  </span>
                  <span className="font-mono tabular-nums">-{formatEur(christmasSavings)}</span>
                </div>
              )}
              {discountAmount > 0 ? (
                <div className="flex justify-between text-[#22C55E]">
                  <span>Bundelkorting ({Math.round(discountRate * 100)}%)</span>
                  <span className="font-mono tabular-nums">-{formatEur(discountAmount)}</span>
                </div>
              ) : (
                paidCount === 1 && (
                  <p className="text-xs text-[#71717A]">
                    Tip: voeg een 2e product toe voor 10% bundelkorting (15% bij 3+).
                  </p>
                )
              )}
              <div className="flex justify-between border-t border-[#232329] pt-3 text-base font-semibold text-[#F4F4F5]">
                <span>Totaal</span>
                <span className="font-mono tabular-nums">{formatEur(total)}</span>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {total > 0 && (
                <div>
                  <label
                    htmlFor="moondev-checkout-email"
                    className="mb-1 block text-xs font-medium text-[#A1A1AA]"
                  >
                    E-mailadres <span className="text-[#71717A]">(optioneel, voor factuur)</span>
                  </label>
                  <input
                    id="moondev-checkout-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => {
                      setCustomerEmail(e.target.value);
                      if (checkoutError) setCheckoutError(null);
                    }}
                    placeholder="jij@voorbeeld.nl"
                    autoComplete="email"
                    className="h-9 w-full rounded-lg border border-[#2a2a36] bg-[#09090B] px-3 text-sm text-[#F4F4F5] placeholder-[#52525B] transition-colors focus:border-[#8B5CF6] focus:outline-none"
                  />
                </div>
              )}

              {checkoutError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs leading-relaxed text-red-200"
                >
                  {checkoutError}
                </p>
              )}

              {checkoutUrl ? (
                <a
                  href={checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-4 text-sm font-semibold text-[#052e16] transition-colors hover:bg-[#16A34A]"
                >
                  <span>Ga verder naar betaling</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : (
                total > 0 && (
                  <button
                    type="button"
                    onClick={handleCheckout}
                    disabled={checkoutLoading}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#8B5CF6] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    {checkoutLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Betaallink aanmaken...</span>
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4" />
                        <span>Afrekenen · {formatEur(total)}</span>
                      </>
                    )}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#2a2a36] bg-[#16161d] px-4 text-xs font-semibold text-[#E4E4E7] transition-colors hover:border-[#3c3c4b] hover:bg-[#1d1d26]"
              >
                {copiedOrder ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#22C55E]" />
                    <span>Overzicht gekopieerd voor ticket</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Kopieer overzicht voor Discord</span>
                  </>
                )}
              </button>

              {total > 0 && (
                <p className="flex items-center justify-center gap-1.5 pt-0.5 text-[11px] text-[#71717A]">
                  <Lock className="h-3 w-3" />
                  <span>Beveiligd afrekenen via Pocketsflow</span>
                </p>
              )}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('remakes');
                  }}
                  className="text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
                >
                  Bekijk remakes &rarr;
                </button>
                <button
                  type="button"
                  onClick={onClear}
                  className="text-xs text-[#71717A] transition-colors hover:text-[#F87171]"
                >
                  Leegmaken
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
