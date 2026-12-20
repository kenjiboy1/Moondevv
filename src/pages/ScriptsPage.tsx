import { useMemo, useState } from 'react';
import { ArrowRight, Check, Plus, Search, ShoppingCart } from 'lucide-react';
import { Framework, PageRoute, ScriptCategory, ScriptProduct } from '../types/moondev';
import { CHRISTMAS_SALE, formatEur, getDiscountedPrice } from '../utils/christmasSale';

interface ScriptsPageProps {
  scripts: ScriptProduct[];
  selectedIds: Set<string>;
  isOwner: boolean;
  onNavigate: (route: PageRoute, slug?: string) => void;
  onAddToCart: (script: ScriptProduct, framework: Framework) => void;
  onOpenOwnerPanel: () => void;
}

const FRAMEWORKS: ('Alle' | Framework)[] = ['Alle', 'QBCore', 'ESX', 'Qbox', 'Standalone'];
const CATEGORIES: ('Alle' | ScriptCategory)[] = [
  'Alle',
  'Voertuigen',
  'Karakter & UI',
  'Politie & Hulpdiensten',
  'Economie',
  'Core & Infra',
];

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'resmon';

export function ScriptsPage({
  scripts,
  selectedIds,
  isOwner,
  onNavigate,
  onAddToCart,
  onOpenOwnerPanel,
}: ScriptsPageProps) {
  const [query, setQuery] = useState('');
  const [framework, setFramework] = useState<'Alle' | Framework>('Alle');
  const [category, setCategory] = useState<'Alle' | ScriptCategory>('Alle');
  const [sort, setSort] = useState<SortOption>('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = scripts.filter((s) => {
      if (framework !== 'Alle' && !s.frameworks.includes(framework)) return false;
      if (category !== 'Alle' && s.category !== category) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.resourceName.toLowerCase().includes(q) &&
        !s.shortDesc.toLowerCase().includes(q) &&
        !s.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === 'price-asc') return a.priceEscrow - b.priceEscrow;
      if (sort === 'price-desc') return b.priceEscrow - a.priceEscrow;
      if (sort === 'resmon') return parseFloat(a.resmonIdle) - parseFloat(b.resmonIdle);
      return Number(b.featured) - Number(a.featured);
    });
  }, [scripts, query, framework, category, sort]);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12 lg:py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#8B5CF6]">Catalogus</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#F4F4F5] sm:text-4xl">
            FiveM scripts voor serieuze servers.
          </h1>
          <p className="mt-3 text-base leading-[1.6] text-[#B4B4BE]">
            Filter op framework of categorie. Bij 2 betaalde producten krijg je automatisch
            10% bundelkorting en bij 3 of meer 15%.
          </p>
        </div>

        {isOwner && (
          <button
            type="button"
            onClick={onOpenOwnerPanel}
            className="inline-flex h-10 items-center gap-2 self-start rounded-lg bg-[#8B5CF6] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED] sm:self-auto whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Script toevoegen</span>
          </button>
        )}
      </div>

      {/* Filter toolbar (always visible) */}
      <div className="mt-9 rounded-2xl border border-[#2a2a36] bg-[#111114]/88 p-4 sm:p-5 backdrop-blur-md">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#262630] bg-[#0c0c10] p-1">
            {FRAMEWORKS.map((fw) => (
              <button
                key={fw}
                type="button"
                onClick={() => setFramework(fw)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  framework === fw
                    ? 'bg-[#262633] text-[#F4F4F5]'
                    : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                }`}
              >
                {fw}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Zoek op naam of resource..."
                className="h-10 w-full rounded-lg border border-[#262630] bg-[#0c0c10] pl-9 pr-3 text-sm text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#8B5CF6] focus:outline-none"
              />
            </label>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sorteer scripts"
              className="h-10 rounded-lg border border-[#262630] bg-[#0c0c10] px-3 text-sm text-[#E4E4E7] focus:border-[#8B5CF6] focus:outline-none"
            >
              <option value="featured">Uitgelicht</option>
              <option value="price-asc">Prijs: laag naar hoog</option>
              <option value="price-desc">Prijs: hoog naar laag</option>
              <option value="resmon">Laagste resmon eerst</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#232329] pt-4 text-xs">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`pb-0.5 font-medium transition-colors whitespace-nowrap ${
                category === cat
                  ? 'border-b border-[#8B5CF6] text-[#F4F4F5]'
                  : 'text-[#8E8E98] hover:text-[#E4E4E7]'
              }`}
            >
              {cat}
            </button>
          ))}
          <span className="ml-auto font-mono text-[#8E8E98] tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'resultaat' : 'resultaten'}
          </span>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#2a2a36] bg-[#111114]/88 py-16 px-6 text-center backdrop-blur-md">
          {scripts.length === 0 ? (
            <>
              <p className="text-base font-semibold text-[#F4F4F5]">
                Er staan momenteel nog geen scripts online.
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-[1.6] text-[#9A9AA5]">
                Zodra je producten toevoegt verschijnen ze hier automatisch onder de juiste categorie en filters.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {isOwner && (
                  <button
                    type="button"
                    onClick={onOpenOwnerPanel}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#8B5CF6] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Eerste script toevoegen</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('remakes')}
                  className={`inline-flex h-10 items-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors ${
                    isOwner
                      ? 'border border-[#32323f] bg-[#17171f] text-[#F4F4F5] hover:bg-[#1f1f2a]'
                      : 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED]'
                  }`}
                >
                  <span>Bekijk remakes</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-base font-medium text-[#E4E4E7]">
                Geen scripts gevonden voor deze filters.
              </p>
              <p className="mt-2 text-sm text-[#8E8E98]">
                Pas je zoekterm of framework aan om alle beschikbare resources te zien.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setFramework('Alle');
                  setCategory('Alle');
                }}
                className="mt-5 inline-flex h-10 items-center rounded-lg border border-[#32323f] bg-[#17171f] px-4 text-sm font-medium text-[#F4F4F5] hover:bg-[#1f1f2a]"
              >
                Filters resetten
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((script) => {
            const isSelected = selectedIds.has(script.id);
            const defaultFw =
              framework !== 'Alle' && script.frameworks.includes(framework)
                ? framework
                : script.frameworks[0];

            return (
              <article
                key={script.id}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#2a2a36] bg-[#111114]/90 backdrop-blur-md transition-all duration-200 hover:border-[#8B5CF6]/55 hover:bg-[#16161d]/94"
              >
                {script.imageUrl && (
                  <button
                    type="button"
                    onClick={() => onNavigate('script-detail', script.slug)}
                    className="aspect-video w-full overflow-hidden bg-[#0b0b0e]"
                  >
                    <img
                      src={script.imageUrl}
                      alt={script.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>
                )}

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-[11px] text-[#8E8E98] tabular-nums truncate">
                      {script.category} · {script.version}
                    </p>
                    <div className="flex items-baseline gap-1.5 font-mono tabular-nums whitespace-nowrap shrink-0">
                      {CHRISTMAS_SALE.enabled && script.priceEscrow > 0 && (
                        <span className="text-xs text-[#71717A] line-through">
                          {formatEur(script.priceEscrow)}
                        </span>
                      )}
                      <span className={`text-sm font-semibold ${CHRISTMAS_SALE.enabled && script.priceEscrow > 0 ? 'text-[#FDE68A]' : 'text-[#F4F4F5]'}`}>
                        {formatEur(getDiscountedPrice(script.priceEscrow))}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('script-detail', script.slug)}
                    className="mt-2.5 text-left text-[19px] font-semibold tracking-[-0.015em] text-[#F4F4F5] transition-colors group-hover:text-[#C4B5FD]"
                  >
                    {script.name}
                  </button>

                  <p className="mt-2 flex-1 text-sm leading-[1.6] text-[#B0B0BA]">
                    {script.shortDesc}
                  </p>

                  <div className="mt-5 flex items-center gap-2 font-mono text-xs text-[#9A9AA5] tabular-nums">
                    <span className="font-medium text-[#22C55E]">{script.resmonIdle}</span>
                    <span className="text-[#52525B]" aria-hidden="true">·</span>
                    <span className="truncate">{script.frameworks.join(' / ')}</span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#23232c] pt-4">
                    <button
                      type="button"
                      onClick={() => onNavigate('script-detail', script.slug)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#B4B4BE] transition-colors hover:text-[#F4F4F5] whitespace-nowrap"
                    >
                      <span>Details</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onAddToCart(script, defaultFw)}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'border border-[#2e3a32] bg-[#161e19] text-[#22C55E]'
                          : 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED]'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Toegevoegd</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-3.5 w-3.5" />
                          <span>Toevoegen</span>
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
    </div>
  );
}
