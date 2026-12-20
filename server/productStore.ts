import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Framework, ScriptCategory, ScriptProduct } from '../src/types/moondev.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');

const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB

const SEED_PRODUCTS: ScriptProduct[] = [
  {
    id: 'today-remake',
    slug: 'today-remake',
    resourceName: 'todayremake',
    name: 'Today Remake',
    category: 'Remakes',
    shortDesc:
      'Strakke FiveM remake in Today stijl, lichtgewicht gebouwd en direct klaar voor jouw server.',
    fullDesc:
      'Volledig nagebouwde FiveM remake in Today stijl. Eenvoudig aan te passen met eigen logo, kleuren en koppelingen. Draait lichtgewicht en werkt op elke moderne server.',
    version: 'v1.0.0',
    resmonIdle: '0.00ms',
    resmonActive: '0.00ms',
    frameworks: ['Standalone', 'QBCore', 'ESX', 'Qbox'],
    dependencies: ['Geen verplichte dependencies'],
    priceEscrow: 7,
    priceOpenSource: 10.5,
    featured: false,
    updatedAt: '19 dec 2026',
    imageUrl: '/assets/aistudio/image_44dd6f56.png',
    features: [
      'Strak en overzichtelijk ontwerp',
      'Eenvoudig aan te passen logo en kleuren',
      'Werkt direct op Standalone, ESX, QBCore en Qbox',
      'Geoptimaliseerd voor snelle en stabiele werking',
    ],
    highlights: [
      { label: 'Idle resmon', value: '0.00ms' },
      { label: 'Type', value: 'Remake' },
      { label: 'Framework', value: 'Standalone' },
      { label: 'Levering', value: 'Direct' },
    ],
    codeFiles: [
      {
        filename: 'config.lua',
        language: 'lua',
        code: `Config = {}\nConfig.Name = 'TODAY'\nConfig.Accent = '#2563EB'`,
      },
    ],
    changelog: [
      {
        version: 'v1.0.0',
        date: '19 dec 2026',
        changes: ['Eerste release van Today Remake'],
      },
    ],
    previewVariant: 'hud',
  },
  {
    id: 'foxility-testserver',
    slug: 'foxility-testserver',
    resourceName: 'foxilitytestserver',
    name: 'Foxility Testserver',
    category: 'Remakes',
    shortDesc:
      'De officiële Foxility Testserver in de originele OG versie. Volledig authentiek opgezet en direct klaar voor jouw server.',
    fullDesc:
      'De officiële Foxility Testserver in de originele OG versie. Met de vertrouwde opzet en authentieke uitstraling van het origineel, overzichtelijk voorbereid en direct klaar om te starten.',
    version: 'v1.0.0',
    resmonIdle: '0.00ms',
    resmonActive: '0.00ms',
    frameworks: ['Standalone', 'QBCore', 'ESX', 'Qbox'],
    dependencies: ['Geen verplichte dependencies'],
    priceEscrow: 150,
    priceOpenSource: 150,
    singlePrice: true,
    salePrice: 95,
    featured: false,
    updatedAt: '20 dec 2026',
    imageUrl: '/assets/aistudio/image_d8dec6e7.png',
    features: [
      'Officiële Foxility Testserver in originele OG versie',
      'Vertrouwde indeling en originele uitstraling',
      'Direct klaar voor gebruik op jouw server',
    ],
    highlights: [
      { label: 'Idle resmon', value: '0.00ms' },
      { label: 'Type', value: 'OG Versie' },
      { label: 'Framework', value: 'Standalone' },
      { label: 'Levering', value: 'Direct' },
    ],
    codeFiles: [
      {
        filename: 'config.lua',
        language: 'lua',
        code: `Config = {}\nConfig.Name = 'Foxility Testserver'\nConfig.Version = 'OG'`,
      },
    ],
    changelog: [
      {
        version: 'v1.0.0',
        date: '20 dec 2026',
        changes: ['Toevoeging van de officiële Foxility Testserver (OG versie)'],
      },
    ],
    previewVariant: 'hud',
  },
];

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function loadProducts(): ScriptProduct[] {
  ensureDirs();
  if (!fs.existsSync(PRODUCTS_FILE)) {
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(SEED_PRODUCTS, null, 2), 'utf8');
    return [...SEED_PRODUCTS];
  }
  try {
    const raw = fs.readFileSync(PRODUCTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ScriptProduct[]) : [...SEED_PRODUCTS];
  } catch {
    return [...SEED_PRODUCTS];
  }
}

export function saveProducts(products: ScriptProduct[]): void {
  ensureDirs();
  const tmpFile = `${PRODUCTS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(products, null, 2), 'utf8');
  fs.renameSync(tmpFile, PRODUCTS_FILE);
}

function detectImageExtension(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return '.png';
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return '.jpg';
  }
  // GIF: GIF87a / GIF89a
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
    return '.gif';
  }
  // WEBP: RIFF....WEBP
  if (
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

export function saveUploadedImage(dataUrl: string): string {
  ensureDirs();
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new Error('Ongeldig afbeeldingsformaat. Gebruik PNG, JPG, WEBP of GIF.');
  }
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
    throw new Error('Afbeelding is te groot (maximaal 3 MB).');
  }
  const detectedExt = detectImageExtension(buffer);
  if (!detectedExt) {
    throw new Error('Bestandsinhoud komt niet overeen met een geldige afbeelding.');
  }
  const filename = `${crypto.randomBytes(16).toString('hex')}${detectedExt}`;
  const target = path.resolve(UPLOADS_DIR, filename);
  if (!target.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Ongeldige opslaglocatie.');
  }
  fs.writeFileSync(target, buffer);
  return `/api/uploads/${filename}`;
}

export function resolveUploadedFile(filename: string): string | null {
  if (!/^[a-f0-9]{32}\.(png|jpg|webp|gif)$/.test(filename)) return null;
  const target = path.resolve(UPLOADS_DIR, filename);
  if (!target.startsWith(UPLOADS_DIR + path.sep)) return null;
  if (!fs.existsSync(target)) return null;
  return target;
}

export function validateExternalImageUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/assets/aistudio/') || trimmed.startsWith('/api/uploads/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function createSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${base || 'product'}-${crypto.randomBytes(3).toString('hex')}`;
}

const VALID_SCRIPT_CATEGORIES = new Set<ScriptCategory>([
  'Voertuigen',
  'Karakter & UI',
  'Politie & Hulpdiensten',
  'Economie',
  'Core & Infra',
  'Remakes',
]);

const VALID_FRAMEWORKS = new Set<Framework>([
  'QBCore',
  'ESX',
  'Qbox',
  'Standalone',
]);

export interface CreateProductInput {
  kind?: unknown;
  name?: unknown;
  description?: unknown;
  category?: unknown;
  frameworks?: unknown;
  priceLocked?: unknown;
  priceUnlocked?: unknown;
  version?: unknown;
  resmonIdle?: unknown;
  imageDataUrl?: unknown;
  imageUrl?: unknown;
}

export function buildProductFromInput(body: CreateProductInput): ScriptProduct {
  const kind = body.kind === 'remake' ? 'remake' : 'script';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';

  if (name.length < 2 || name.length > 80) {
    throw new Error('Productnaam moet tussen 2 en 80 tekens lang zijn.');
  }
  if (description.length < 4 || description.length > 800) {
    throw new Error('Beschrijving moet tussen 4 en 800 tekens lang zijn.');
  }

  const priceLockedNum = Number(body.priceLocked);
  const priceUnlockedNum = Number(body.priceUnlocked);
  const priceEscrow = Number.isFinite(priceLockedNum) && priceLockedNum >= 0 ? Math.min(9999, Math.round(priceLockedNum * 100) / 100) : 0;
  const priceOpenSource = Number.isFinite(priceUnlockedNum) && priceUnlockedNum >= 0 ? Math.min(9999, Math.round(priceUnlockedNum * 100) / 100) : priceEscrow;

  const rawCategory = typeof body.category === 'string' ? body.category : '';
  const category: ScriptCategory =
    kind === 'remake'
      ? 'Remakes'
      : VALID_SCRIPT_CATEGORIES.has(rawCategory as ScriptCategory) && rawCategory !== 'Remakes'
      ? (rawCategory as ScriptCategory)
      : 'Core & Infra';

  const rawFrameworks = Array.isArray(body.frameworks) ? body.frameworks : [];
  const frameworks = rawFrameworks.filter((fw): fw is Framework =>
    VALID_FRAMEWORKS.has(fw as Framework)
  );
  const safeFrameworks: Framework[] = frameworks.length > 0 ? frameworks : ['Standalone'];

  let resolvedImage: string | undefined;
  if (typeof body.imageDataUrl === 'string' && body.imageDataUrl.trim()) {
    resolvedImage = saveUploadedImage(body.imageDataUrl.trim());
  } else if (typeof body.imageUrl === 'string' && body.imageUrl.trim()) {
    const validated = validateExternalImageUrl(body.imageUrl);
    if (!validated) {
      throw new Error('Afbeelding URL moet beginnen met http:// of https://.');
    }
    resolvedImage = validated;
  }

  const version =
    typeof body.version === 'string' && /^v?\d+\.\d+(\.\d+)?$/.test(body.version.trim())
      ? body.version.trim().startsWith('v')
        ? body.version.trim()
        : `v${body.version.trim()}`
      : 'v1.0.0';

  const resmonIdle =
    typeof body.resmonIdle === 'string' && /^\d+\.\d{2}ms$/.test(body.resmonIdle.trim())
      ? body.resmonIdle.trim()
      : '0.00ms';

  const slug = createSlug(name);
  const resourceName =
    kind === 'remake'
      ? name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'moondevremake'
      : `moondev-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'script'}`;
  const updatedAt = new Date().toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return {
    id: slug,
    slug,
    resourceName,
    name,
    category,
    shortDesc: description.length > 140 ? `${description.slice(0, 137)}...` : description,
    fullDesc: description,
    version,
    resmonIdle,
    resmonActive: '0.01ms',
    frameworks: safeFrameworks,
    dependencies: ['Geen verplichte dependencies'],
    priceEscrow,
    priceOpenSource,
    featured: kind === 'script',
    updatedAt,
    imageUrl: resolvedImage,
    features: [
      'Direct inzetbaar op jouw server',
      'Geoptimaliseerd voor lage resmon',
      'Configuratie eenvoudig aan te passen',
    ],
    highlights: [
      { label: 'Idle resmon', value: resmonIdle },
      { label: 'Type', value: kind === 'remake' ? 'Remake' : 'Script' },
      { label: 'Versie', value: version },
      { label: 'Bijgewerkt', value: updatedAt },
    ],
    codeFiles: [
      {
        filename: 'config.lua',
        language: 'lua',
        code: `Config = {}\nConfig.Name = '${name.replace(/'/g, '')}'\nConfig.Locale = 'nl'`,
      },
    ],
    changelog: [
      {
        version,
        date: updatedAt,
        changes: [`Eerste release van ${name}`],
      },
    ],
    previewVariant: 'hud',
  };
}
