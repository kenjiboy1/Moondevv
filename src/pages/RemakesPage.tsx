import { useState } from 'react';
import { Check, Maximize2, Plus, ShoppingCart, X } from 'lucide-react';
import { Framework, LicenseType, ScriptProduct } from '../types/moondev';
import { CHRISTMAS_SALE, formatEur, getProductSalePrice } from '../utils/christmasSale';

interface RemakesPageProps {
  remakes: ScriptProduct[];
  selectedIds: Set<string>;
  isOwner: boolean;
  onAddToCart: (script: ScriptProduct, framework: Framework, license: LicenseType) => void;
  onOpenOwnerPanel: () => void;
}

export function RemakesPage({
  remakes,
  selectedIds,
  isOwner,
  onAddToCart,
  onOpenOwnerPanel,
}: RemakesPageProps) {
  const [licenses, setLicenses] = useState<Record<string, LicenseType>>({});
  const [previewProduct, setPreviewProduct] = useState<ScriptProduct | null>(null);

  const getLicense = (id: string): LicenseType => licenses[id] || 'escrow';

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12 lg:py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#8B5CF6]">Remakes</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#F4F4F5] sm:text-4xl">
            FiveM Remakes
          </h1>
          <p className="mt-3 text-base leading-[1.6] text-[#B4B4BE]">
            Nauwkeurig nagebouwde remakes, schoon opgebouwd en direct klaar voor gebruik op jouw server.
          </p>
        </div>

        {isOwner && (
          <button
            type="button"
            onClick={onOpenOwnerPanel}
            className="inline-flex h-10 items-center gap-2 self-start rounded-lg bg-[#8B5CF6] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED] sm:self-auto whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Remake toevoegen</span>
          </button>
        )}
      </div>

      {remakes.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#2a2a36] bg-[#111114]/90 p-10 text-center backdrop-blur-md">
          <p className="text-base font-semibold text-[#F4F4F5]">
            Er staan momenteel nog geen remakes online.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {remakes.map((product) => {
            const isSinglePrice = Boolean(product.singlePrice);
            const license: LicenseType = isSinglePrice ? 'escrow' : getLicense(product.id);
            const isInCart = selectedIds.has(product.id);
            const activeBasePrice =
              license === 'opensource' ? product.priceOpenSource : product.priceEscrow;
            const activePrice = getProductSalePrice(activeBasePrice, product.salePrice);
            const hasDiscount = CHRISTMAS_SALE.enabled && activePrice < activeBasePrice;
            const hasCustomSalePrice =
              typeof product.salePrice === 'number' && product.salePrice < activeBasePrice;
            const lockedPrice = getProductSalePrice(product.priceEscrow, product.salePrice);
            const unlockedPrice = getProductSalePrice(product.priceOpenSource, product.salePrice);

            return (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#2a2a36] bg-[#111114]/90 backdrop-blur-md transition-all duration-200 hover:border-[#8B5CF6]/55 hover:bg-[#16161d]/94"
              >
                {product.imageUrl && (
                  <div className="relative aspect-video w-full overflow-hidden bg-[#0b0b0e]">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <button
                      type="button"
                      onClick={() => setPreviewProduct(product)}
                      className="absolute bottom-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-[#09090B]/75 text-[#F4F4F5] backdrop-blur-sm transition-colors hover:bg-[#09090B]"
                      aria-label={`Vergroot afbeelding van ${product.name}`}
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-[11px] text-[#8E8E98] tabular-nums">
                      {product.category} · {product.version}
                      {hasDiscount && (
                        <span className="ml-2 text-[#86EFAC]">
                          · {hasCustomSalePrice ? 'kerstkorting' : `${CHRISTMAS_SALE.percent}% kerstkorting`}
                        </span>
                      )}
                    </p>
                    <div className="flex items-baseline gap-2 shrink-0 tabular-nums font-mono">
                      {hasDiscount && (
                        <span className="text-xs text-[#71717A] line-through">
                          {formatEur(activeBasePrice)}
                        </span>
                      )}
                      <span className="text-base font-bold text-[#FDE68A]">
                        {formatEur(activePrice)}
                      </span>
                    </div>
                  </div>

                  <h2 className="mt-2 text-lg font-semibold tracking-[-0.01em] text-[#F4F4F5]">
                    {product.name}
                  </h2>

                  <p className="mt-2 flex-1 text-sm leading-[1.55] text-[#B0B0BA]">
                    {product.shortDesc}
                  </p>

                  <div className="mt-5 border-t border-[#23232c] pt-4">
                    {isSinglePrice ? (
                      <div className="flex h-[38px] items-center justify-center rounded-lg border border-[#262630] bg-[#0c0c10] px-3 text-xs font-medium text-[#A1A1AA]">
                        Originele OG versie · Vaste prijs
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#262630] bg-[#0c0c10] p-1">
                        <button
                          type="button"
                          onClick={() =>
                            setLicenses((prev) => ({ ...prev, [product.id]: 'escrow' }))
                          }
                          className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            license === 'escrow'
                              ? 'bg-[#262633] text-[#F4F4F5]'
                              : 'text-[#8E8E98] hover:text-[#E4E4E7]'
                          }`}
                        >
                          Locked · {formatEur(lockedPrice)}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setLicenses((prev) => ({ ...prev, [product.id]: 'opensource' }))
                          }
                          className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            license === 'opensource'
                              ? 'bg-[#262633] text-[#F4F4F5]'
                              : 'text-[#8E8E98] hover:text-[#E4E4E7]'
                          }`}
                        >
                          Unlocked · {formatEur(unlockedPrice)}
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onAddToCart(product, 'Standalone', license)}
                      className={`mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
                        isInCart
                          ? 'border border-[#2e3a32] bg-[#161e19] text-[#22C55E]'
                          : 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED]'
                      }`}
                    >
                      {isInCart ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>In winkelwagen</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-4 w-4" />
                          <span>In winkelwagen</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {previewProduct && previewProduct.imageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setPreviewProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Volledige afbeelding ${previewProduct.name}`}
        >
          <div
            className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-xl border border-[#32323e] bg-[#09090B]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewProduct(null)}
              className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-black/70 text-white transition-colors hover:bg-black"
              aria-label="Sluit voorbeeld"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={previewProduct.imageUrl}
              alt={previewProduct.name}
              referrerPolicy="no-referrer"
              className="max-h-[88vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
