import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import { Framework, ScriptCategory, ScriptProduct } from '../types/moondev';

interface OwnerPanelModalProps {
  open: boolean;
  products: ScriptProduct[];
  storageMode: 'server' | 'kv' | 'local';
  onClose: () => void;
  onProductsUpdated: (products: ScriptProduct[], persistedLocally?: boolean) => void;
}

const SCRIPT_CATEGORIES: ScriptCategory[] = [
  'Voertuigen',
  'Karakter & UI',
  'Politie & Hulpdiensten',
  'Economie',
  'Core & Infra',
];

const ALL_FRAMEWORKS: Framework[] = ['QBCore', 'ESX', 'Qbox', 'Standalone'];

export function OwnerPanelModal({
  open,
  products,
  storageMode,
  onClose,
  onProductsUpdated,
}: OwnerPanelModalProps) {
  const [tab, setTab] = useState<'create' | 'manage'>('create');
  const [kind, setKind] = useState<'script' | 'remake'>('script');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ScriptCategory>('Voertuigen');
  const [frameworks, setFrameworks] = useState<Framework[]>(['Standalone']);
  const [priceLocked, setPriceLocked] = useState('7.00');
  const [priceUnlocked, setPriceUnlocked] = useState('10.50');
  const [imageUrl, setImageUrl] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [imageName, setImageName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!open) return null;

  const toggleFramework = (fw: Framework) => {
    setFrameworks((prev) =>
      prev.includes(fw) ? prev.filter((item) => item !== fw) : [...prev, fw]
    );
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
      setError('Kies een PNG, JPG, WEBP of GIF afbeelding.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Afbeelding mag maximaal 3 MB zijn.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
        setImageName(file.name);
        setImageUrl('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError('Vul een productnaam in (minimaal 2 tekens).');
      return;
    }
    if (description.trim().length < 4) {
      setError('Vul een beschrijving in (minimaal 4 tekens).');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        kind,
        name: name.trim(),
        description: description.trim(),
        category: kind === 'remake' ? 'Remakes' : category,
        frameworks: frameworks.length > 0 ? frameworks : ['Standalone'],
        priceLocked: Number(priceLocked.replace(',', '.')),
        priceUnlocked: Number(priceUnlocked.replace(',', '.')),
        imageDataUrl: imageDataUrl || undefined,
        imageUrl: !imageDataUrl && imageUrl.trim() ? imageUrl.trim() : undefined,
      };

      if (storageMode === 'local') {
        const slugBase =
          payload.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 48) || 'product';
        const id = `${slugBase}-${Math.random().toString(16).slice(2, 8)}`;
        const resourceName =
          kind === 'remake'
            ? payload.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'moondevremake'
            : `moondev-${payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'script'}`;
        const priceEscrow = Number.isFinite(payload.priceLocked)
          ? Math.max(0, Math.round(payload.priceLocked * 100) / 100)
          : 0;
        const priceOpenSource = Number.isFinite(payload.priceUnlocked)
          ? Math.max(0, Math.round(payload.priceUnlocked * 100) / 100)
          : priceEscrow;
        const safeFrameworks: Framework[] =
          frameworks.length > 0 ? frameworks : ['Standalone'];
        const updatedAt = new Date().toLocaleDateString('nl-NL', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
        const newProduct: ScriptProduct = {
          id,
          slug: id,
          resourceName,
          name: payload.name,
          category: kind === 'remake' ? 'Remakes' : category,
          shortDesc:
            payload.description.length > 140
              ? `${payload.description.slice(0, 137)}...`
              : payload.description,
          fullDesc: payload.description,
          version: 'v1.0.0',
          resmonIdle: '0.00ms',
          resmonActive: '0.01ms',
          frameworks: safeFrameworks,
          dependencies: ['Geen verplichte dependencies'],
          priceEscrow,
          priceOpenSource,
          featured: kind === 'script',
          updatedAt,
          imageUrl: payload.imageDataUrl || payload.imageUrl,
          features: [
            'Direct inzetbaar op jouw server',
            'Geoptimaliseerd voor lage resmon',
            'Configuratie eenvoudig aan te passen',
          ],
          highlights: [
            { label: 'Idle resmon', value: '0.00ms' },
            { label: 'Type', value: kind === 'remake' ? 'Remake' : 'Script' },
            { label: 'Versie', value: 'v1.0.0' },
            { label: 'Bijgewerkt', value: updatedAt },
          ],
          codeFiles: [
            {
              filename: 'config.lua',
              language: 'lua',
              code: `Config = {}\nConfig.Name = '${payload.name.replace(/'/g, '')}'\nConfig.Locale = 'nl'`,
            },
          ],
          changelog: [
            {
              version: 'v1.0.0',
              date: updatedAt,
              changes: [`Eerste release van ${payload.name}`],
            },
          ],
          previewVariant: 'hud',
        };
        onProductsUpdated([newProduct, ...products], true);
        setSuccess(
          `"${payload.name}" is lokaal toegevoegd aan ${kind === 'remake' ? 'Remakes' : 'Scripts'}.`
        );
        setName('');
        setDescription('');
        setImageUrl('');
        setImageDataUrl('');
        setImageName('');
        return;
      }

      const resp = await fetch('/api/products', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await resp.json()) as {
        product?: ScriptProduct;
        products?: ScriptProduct[];
        error?: string;
      };
      if (!resp.ok || !data.products) {
        throw new Error(data.error || 'Kon product niet toevoegen.');
      }

      onProductsUpdated(data.products, false);
      setSuccess(`"${name.trim()}" is toegevoegd aan ${kind === 'remake' ? 'Remakes' : 'Scripts'}.`);
      setName('');
      setDescription('');
      setImageUrl('');
      setImageDataUrl('');
      setImageName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Opslaan mislukt.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    setError(null);
    if (storageMode === 'local') {
      const next = products.filter((p) => p.id !== id);
      onProductsUpdated(next, true);
      setSuccess(`"${title}" is lokaal verwijderd.`);
      return;
    }
    try {
      const resp = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = (await resp.json()) as { products?: ScriptProduct[]; error?: string };
      if (!resp.ok || !data.products) {
        throw new Error(data.error || 'Kon product niet verwijderen.');
      }
      onProductsUpdated(data.products, false);
      setSuccess(`"${title}" is verwijderd.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verwijderen mislukt.');
    }
  };

  const previewSrc = imageDataUrl || imageUrl.trim() || '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Owner productbeheer"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#2a2a36] bg-[#111114] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#232329] px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#F4F4F5]">Owner beheer</h2>
            <p className="text-xs text-[#71717A]">
              Voeg Scripts of Remakes toe met foto, naam, beschrijving en prijzen.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#232329] text-[#A1A1AA] transition-colors hover:bg-[#1a1a22] hover:text-[#F4F4F5]"
            aria-label="Sluit owner beheer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-1 border-b border-[#232329] bg-[#0e0e11] px-6 py-2.5">
          <button
            type="button"
            onClick={() => {
              setTab('create');
              setError(null);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'create'
                ? 'bg-[#262633] text-[#F4F4F5]'
                : 'text-[#8E8E98] hover:text-[#E4E4E7]'
            }`}
          >
            Product toevoegen
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('manage');
              setError(null);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'manage'
                ? 'bg-[#262633] text-[#F4F4F5]'
                : 'text-[#8E8E98] hover:text-[#E4E4E7]'
            }`}
          >
            Huidige producten ({products.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {storageMode === 'local' && (
            <div className="mb-4 rounded-lg border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3.5 py-2.5 text-xs leading-relaxed text-[#DDD6FE]">
              Op Cloudflare Pages worden producten nu lokaal in deze browser opgeslagen. Koppel
              een KV-binding <span className="font-mono">MOONDEV_KV</span> in Pages Settings om
              producten direct voor alle bezoekers op te slaan.
            </div>
          )}
          {error && (
            <div className="mb-4 rounded-lg border border-[#ef4444]/35 bg-[#ef4444]/10 px-3.5 py-2.5 text-xs text-[#FCA5A5]">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 rounded-lg border border-[#22C55E]/35 bg-[#22C55E]/10 px-3.5 py-2.5 text-xs text-[#86EFAC]">
              {success}
            </div>
          )}

          {tab === 'create' ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#232329] bg-[#0c0c10] p-1">
                <button
                  type="button"
                  onClick={() => setKind('script')}
                  className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                    kind === 'script'
                      ? 'bg-[#8B5CF6] text-white'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  Script
                </button>
                <button
                  type="button"
                  onClick={() => setKind('remake')}
                  className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                    kind === 'remake'
                      ? 'bg-[#8B5CF6] text-white'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  Remake
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">Naam *</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={kind === 'remake' ? 'Bijv. City Remake' : 'Bijv. Advanced Garage'}
                    className="h-10 w-full rounded-lg border border-[#262630] bg-[#0c0c10] px-3 text-sm text-[#F4F4F5] placeholder:text-[#52525B] focus:border-[#8B5CF6] focus:outline-none"
                  />
                </label>

                {kind === 'script' ? (
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
                      Categorie
                    </span>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ScriptCategory)}
                      className="h-10 w-full rounded-lg border border-[#262630] bg-[#0c0c10] px-3 text-sm text-[#E4E4E7] focus:border-[#8B5CF6] focus:outline-none"
                    >
                      {SCRIPT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <div className="flex flex-col justify-end">
                    <p className="text-xs text-[#71717A]">
                      Remakes worden geplaatst op de pagina Remakes met Locked en Unlocked opties.
                    </p>
                  </div>
                )}
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
                  Beschrijving *
                </span>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Beschrijf kort wat dit product doet..."
                  className="w-full rounded-lg border border-[#262630] bg-[#0c0c10] px-3 py-2 text-sm text-[#F4F4F5] placeholder:text-[#52525B] focus:border-[#8B5CF6] focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
                    {kind === 'remake' ? 'Prijs Locked (€)' : 'Prijs Escrow (€)'}
                  </span>
                  <input
                    type="text"
                    value={priceLocked}
                    onChange={(e) => setPriceLocked(e.target.value)}
                    placeholder="7.00"
                    className="h-10 w-full rounded-lg border border-[#262630] bg-[#0c0c10] px-3 font-mono text-sm text-[#F4F4F5] focus:border-[#8B5CF6] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
                    {kind === 'remake' ? 'Prijs Unlocked (€)' : 'Prijs Open Source (€)'}
                  </span>
                  <input
                    type="text"
                    value={priceUnlocked}
                    onChange={(e) => setPriceUnlocked(e.target.value)}
                    placeholder="10.50"
                    className="h-10 w-full rounded-lg border border-[#262630] bg-[#0c0c10] px-3 font-mono text-sm text-[#F4F4F5] focus:border-[#8B5CF6] focus:outline-none"
                  />
                </label>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-medium text-[#A1A1AA]">Frameworks</p>
                <div className="flex flex-wrap gap-2">
                  {ALL_FRAMEWORKS.map((fw) => (
                    <button
                      key={fw}
                      type="button"
                      onClick={() => toggleFramework(fw)}
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        frameworks.includes(fw)
                          ? 'border-[#8B5CF6] bg-[#8B5CF6]/15 text-[#F4F4F5]'
                          : 'border-[#262630] bg-[#0c0c10] text-[#8E8E98] hover:text-[#E4E4E7]'
                      }`}
                    >
                      {fw}
                    </button>
                  ))}
                </div>
              </div>

              {/* Image upload or URL */}
              <div className="rounded-xl border border-[#262630] bg-[#0c0c10] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#E4E4E7]">Productfoto</span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#32323e] bg-[#16161e] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:bg-[#1f1f2b]">
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>{imageName ? 'Andere foto kiezen' : 'Upload foto'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                {imageName && (
                  <p className="font-mono text-[11px] text-[#22C55E]">
                    Gekozen bestand: {imageName}
                  </p>
                )}

                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    if (e.target.value.trim()) {
                      setImageDataUrl('');
                      setImageName('');
                    }
                  }}
                  placeholder="Of plak een afbeelding URL (https://...)"
                  className="h-9 w-full rounded-lg border border-[#262630] bg-[#111114] px-3 text-xs text-[#F4F4F5] placeholder:text-[#52525B] focus:border-[#8B5CF6] focus:outline-none"
                />

                {previewSrc && (
                  <div className="overflow-hidden rounded-lg border border-[#232329]">
                    <img
                      src={previewSrc}
                      alt="Voorbeeld productfoto"
                      referrerPolicy="no-referrer"
                      className="h-40 w-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-10 items-center rounded-lg bg-[#8B5CF6] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED] disabled:opacity-60"
                >
                  {submitting ? 'Opslaan...' : 'Product opslaan'}
                </button>
              </div>
            </form>
          ) : (
            <div className="divide-y divide-[#232329]">
              {products.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#8E8E98]">
                  Er zijn nog geen producten opgeslagen.
                </p>
              ) : (
                products.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-4 py-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="h-12 w-16 shrink-0 rounded-md border border-[#232329] object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-md border border-[#232329] bg-[#18181f] text-[10px] text-[#71717A]">
                          Geen foto
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#F4F4F5]">{p.name}</p>
                        <p className="truncate font-mono text-xs text-[#8E8E98] tabular-nums">
                          {p.category} · € {p.priceEscrow.toFixed(2).replace('.', ',')} / €{' '}
                          {p.priceOpenSource.toFixed(2).replace('.', ',')}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.name)}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#71717A] transition-colors hover:bg-[#1a1a22] hover:text-[#F87171]"
                      aria-label={`Verwijder ${p.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
