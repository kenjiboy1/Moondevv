import { useState } from 'react';
import { ArrowLeft, Check, ShoppingCart } from 'lucide-react';
import { Framework, LicenseType, PageRoute, ScriptProduct } from '../types/moondev';
import { CodeBlock } from '../components/CodeBlock';
import { ScriptPreviewMockup } from '../components/ScriptPreviewMockup';
import { CHRISTMAS_SALE, formatEur, getDiscountedPrice } from '../utils/christmasSale';

interface ScriptDetailPageProps {
  script: ScriptProduct;
  isInCart: boolean;
  onBack: () => void;
  onAddToCart: (script: ScriptProduct, framework: Framework, license: LicenseType) => void;
  onNavigate: (route: PageRoute) => void;
}

export function ScriptDetailPage({
  script,
  isInCart,
  onBack,
  onAddToCart,
  onNavigate,
}: ScriptDetailPageProps) {
  const [license, setLicense] = useState<LicenseType>('escrow');
  const [framework, setFramework] = useState<Framework>(script.frameworks[0]);

  const basePrice =
    license === 'opensource' ? script.priceOpenSource : script.priceEscrow;
  const activePrice = getDiscountedPrice(basePrice);
  const hasDiscount = CHRISTMAS_SALE.enabled && basePrice > 0;

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Terug naar scripts</span>
      </button>

      {/* Main split */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-10">
          <div>
            <p className="font-mono text-xs text-[#71717A] tabular-nums">
              {script.category} · {script.resourceName} · {script.version}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#F4F4F5] sm:text-4xl">
              {script.name}
            </h1>
            <p className="mt-4 max-w-[66ch] text-base leading-[1.65] text-[#A1A1AA]">
              {script.fullDesc}
            </p>
          </div>

          {/* Inline UI Preview or uploaded product photo */}
          <div>
            <h2 className="mb-3 text-sm font-semibold text-[#E4E4E7]">
              {script.imageUrl ? 'Productafbeelding' : 'In-game interface overzicht'}
            </h2>
            {script.imageUrl ? (
              <div className="overflow-hidden rounded-xl border border-[#2a2a36] bg-[#111114]">
                <img
                  src={script.imageUrl}
                  alt={script.name}
                  referrerPolicy="no-referrer"
                  className="max-h-[460px] w-full object-cover"
                />
              </div>
            ) : (
              <ScriptPreviewMockup script={script} />
            )}
          </div>

          {/* Code Tabs */}
          <div>
            <h2 className="mb-3 text-sm font-semibold text-[#E4E4E7]">
              Code &amp; configuratievoorbeeld
            </h2>
            <CodeBlock files={script.codeFiles} showLineNumbers />
          </div>

          {/* Features */}
          <div className="border-t border-[#232329] pt-8">
            <h2 className="text-xl font-semibold text-[#F4F4F5]">Belangrijkste functies</h2>
            <ul className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {script.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm leading-[1.55] text-[#D4D4D8]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5CF6]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Changelog */}
          <div className="border-t border-[#232329] pt-8">
            <h2 className="text-xl font-semibold text-[#F4F4F5]">Changelog</h2>
            <div className="mt-5 divide-y divide-[#232329]">
              {script.changelog.map((entry) => (
                <div key={entry.version} className="py-5 first:pt-0">
                  <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                    <span className="font-semibold text-[#F4F4F5]">{entry.version}</span>
                    <span className="text-[#52525B]" aria-hidden="true">·</span>
                    <span className="text-[#71717A]">{entry.date}</span>
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-[#A1A1AA]">
                    {entry.changes.map((c) => (
                      <li key={c}>— {c}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Purchase / Spec sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-xl border border-[#232329] bg-[#111114] p-6">
            <div className="flex items-baseline justify-between border-b border-[#232329] pb-4">
              <span className="text-sm text-[#A1A1AA]">
                {activePrice === 0 ? 'Licentie' : license === 'opensource' ? 'Open Source' : 'Cfx.re Escrow'}
              </span>
              <div className="flex flex-col items-end font-mono tabular-nums">
                <div className="flex items-baseline gap-2">
                  {hasDiscount && (
                    <span className="text-sm text-[#71717A] line-through">
                      {formatEur(basePrice)}
                    </span>
                  )}
                  <span className={`text-2xl font-bold ${hasDiscount ? 'text-[#FDE68A]' : 'text-[#F4F4F5]'}`}>
                    {formatEur(activePrice)}
                  </span>
                </div>
                {hasDiscount && (
                  <span className="mt-0.5 text-[11px] font-medium text-[#86EFAC]">
                    {CHRISTMAS_SALE.percent}% kerstkorting ({CHRISTMAS_SALE.code})
                  </span>
                )}
              </div>
            </div>

            {script.priceEscrow > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-medium text-[#A1A1AA]">Kies licentievorm</p>
                <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#232329] bg-[#0D0D10] p-1">
                  <button
                    type="button"
                    onClick={() => setLicense('escrow')}
                    className={`rounded-md py-2 text-xs font-medium transition-colors ${
                      license === 'escrow'
                        ? 'bg-[#23232c] text-[#F4F4F5]'
                        : 'text-[#71717A] hover:text-[#D4D4D8]'
                    }`}
                  >
                    Escrow
                  </button>
                  <button
                    type="button"
                    onClick={() => setLicense('opensource')}
                    className={`rounded-md py-2 text-xs font-medium transition-colors ${
                      license === 'opensource'
                        ? 'bg-[#23232c] text-[#F4F4F5]'
                        : 'text-[#71717A] hover:text-[#D4D4D8]'
                    }`}
                  >
                    Open Source
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#71717A]">
                  {license === 'opensource'
                    ? 'Volledige toegang tot alle bronbestanden voor eigen uitbreidingen.'
                    : 'Config, locales en UI-bestanden volledig aanpasbaar. Kernlogica beveiligd via Keymaster.'}
                </p>
              </div>
            )}

            <div className="mt-5">
              <p className="mb-2 text-xs font-medium text-[#A1A1AA]">Doelframework</p>
              <div className="flex flex-wrap gap-1.5">
                {script.frameworks.map((fw) => (
                  <button
                    key={fw}
                    type="button"
                    onClick={() => setFramework(fw)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                      framework === fw
                        ? 'border-[#8B5CF6] bg-[#8B5CF6]/15 text-[#F4F4F5]'
                        : 'border-[#232329] bg-[#0D0D10] text-[#A1A1AA] hover:text-[#F4F4F5]'
                    }`}
                  >
                    {fw}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onAddToCart(script, framework, license)}
              className={`mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors ${
                isInCart
                  ? 'border border-[#2e2e38] bg-[#1a1a22] text-[#22C55E] hover:bg-[#22222c]'
                  : 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED]'
              }`}
            >
              {isInCart ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Toegevoegd aan winkelwagen</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" />
                  <span>In winkelwagen</span>
                </>
              )}
            </button>

            <dl className="mt-6 space-y-3 border-t border-[#232329] pt-5 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#71717A]">Idle resmon</dt>
                <dd className="font-mono text-[#22C55E] tabular-nums">{script.resmonIdle}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#71717A]">Actief resmon</dt>
                <dd className="font-mono text-[#E4E4E7] tabular-nums">{script.resmonActive}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#71717A]">Versie</dt>
                <dd className="font-mono text-[#E4E4E7] tabular-nums">{script.version}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#71717A]">Laatste update</dt>
                <dd className="text-[#E4E4E7]">{script.updatedAt}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#71717A]">Vereisten</dt>
                <dd className="text-right text-[#E4E4E7]">{script.dependencies.join(', ')}</dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-[#232329] pt-4 text-center">
              <button
                type="button"
                onClick={() => onNavigate('docs')}
                className="text-xs font-medium text-[#A78BFA] transition-colors hover:text-[#C4B5FD]"
              >
                Bekijk installatiedocumentatie &rarr;
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
