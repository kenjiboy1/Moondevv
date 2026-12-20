import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Framework, LicenseType, ScriptProduct } from '../src/types/moondev.ts';

const POCKETSFLOW_API_BASE = 'https://api.pocketsflow.com';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const PF_CACHE_FILE = path.join(DATA_DIR, 'pocketsflow-products.json');

// Must match src/utils/christmasSale.ts so client and server prices are always identical
const CHRISTMAS_SALE = {
  enabled: true,
  percent: 20,
  code: 'KERST20',
};

const VALID_FRAMEWORKS = new Set<Framework>(['QBCore', 'ESX', 'Qbox', 'Standalone']);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface CheckoutItemInput {
  scriptId: string;
  license: LicenseType;
  framework: Framework;
}

export interface ServerOrderLine {
  scriptId: string;
  name: string;
  resourceName: string;
  licenseLabel: string;
  framework: Framework;
  baseCents: number;
  unitCents: number;
}

export interface ServerCalculatedOrder {
  referenceId: string;
  fingerprint: string;
  productTitle: string;
  description: string;
  lines: ServerOrderLine[];
  totalCents: number;
  totalEur: number;
  summaryText: string;
}

export function getPocketsflowApiKey(): string {
  return (process.env['POCKETSFLOW_API_KEY'] || '').trim();
}

export function validateCheckoutEmail(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > 254 || !EMAIL_RE.test(trimmed)) {
    throw new Error('Vul een geldig e-mailadres in of laat het veld leeg.');
  }
  return trimmed;
}

function getSaleCents(basePrice: number, salePriceOverride?: number): number {
  const baseCents = Math.max(0, Math.round(basePrice * 100));
  if (!CHRISTMAS_SALE.enabled || baseCents <= 0) return baseCents;
  if (
    typeof salePriceOverride === 'number' &&
    Number.isFinite(salePriceOverride) &&
    salePriceOverride >= 0 &&
    salePriceOverride < basePrice
  ) {
    return Math.round(salePriceOverride * 100);
  }
  return Math.round(baseCents * (1 - CHRISTMAS_SALE.percent / 100));
}

export function calculateServerOrder(
  rawItems: unknown,
  catalog: ScriptProduct[]
): ServerCalculatedOrder {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('Je winkelwagen is leeg.');
  }
  if (rawItems.length > 25) {
    throw new Error('Te veel producten in één bestelling.');
  }

  const byId = new Map(catalog.map((p) => [p.id, p]));
  const seen = new Set<string>();
  const lines: ServerOrderLine[] = [];

  for (const raw of rawItems) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Record<string, unknown>;
    const scriptId = typeof item['scriptId'] === 'string' ? item['scriptId'].trim() : '';
    if (!scriptId || seen.has(scriptId)) continue;
    const product = byId.get(scriptId);
    if (!product) {
      throw new Error('Een product in je winkelwagen bestaat niet meer.');
    }
    seen.add(scriptId);

    const license: LicenseType =
      !product.singlePrice && item['license'] === 'opensource' ? 'opensource' : 'escrow';
    const rawFw = typeof item['framework'] === 'string' ? item['framework'] : 'Standalone';
    const framework: Framework = VALID_FRAMEWORKS.has(rawFw as Framework)
      ? (rawFw as Framework)
      : 'Standalone';

    const basePrice =
      !product.singlePrice && license === 'opensource'
        ? product.priceOpenSource
        : product.priceEscrow;
    const baseCents = Math.max(0, Math.round(basePrice * 100));
    const unitCents = getSaleCents(basePrice, product.salePrice);

    const isRemake = product.category === 'Remakes';
    const licenseLabel = product.singlePrice
      ? 'OG versie'
      : license === 'opensource'
      ? isRemake
        ? 'Unlocked'
        : 'Open Source'
      : isRemake
      ? 'Locked'
      : 'Escrow';

    lines.push({
      scriptId: product.id,
      name: product.name,
      resourceName: product.resourceName,
      licenseLabel,
      framework,
      baseCents,
      unitCents,
    });
  }

  if (lines.length === 0) {
    throw new Error('Geen geldige producten gevonden in je winkelwagen.');
  }

  const paidCount = lines.filter((l) => l.baseCents > 0).length;
  const christmasSubtotalCents = lines.reduce((sum, l) => sum + l.unitCents, 0);
  const discountRate = paidCount >= 3 ? 0.15 : paidCount === 2 ? 0.1 : 0;
  const discountCents = Math.round(christmasSubtotalCents * discountRate);
  const totalCents = Math.max(0, christmasSubtotalCents - discountCents);

  if (totalCents <= 0) {
    throw new Error('Gratis producten kun je direct via Discord claimen.');
  }

  const sortedIds = [...lines]
    .map((l) => `${l.scriptId}:${l.licenseLabel}`)
    .sort()
    .join('|');
  const fingerprint = `${sortedIds}@${totalCents}`;
  const referenceId = `md_${crypto.randomBytes(6).toString('hex')}`;

  const productTitle =
    lines.length === 1
      ? `MoonDev - ${lines[0].name} (${lines[0].licenseLabel})`
      : `MoonDev Bundel (${lines.length} producten)`;
  const summaryText = lines
    .map((l) => `${l.name} (${l.licenseLabel}, ${l.framework})`)
    .join(' + ');
  const description = `${summaryText}. Directe digitale bestelling via moondev.nl.`.slice(0, 480);

  return {
    referenceId,
    fingerprint,
    productTitle,
    description,
    lines,
    totalCents,
    totalEur: Number((totalCents / 100).toFixed(2)),
    summaryText,
  };
}

function readCache(): Record<string, string> {
  try {
    if (!fs.existsSync(PF_CACHE_FILE)) return {};
    const parsed = JSON.parse(fs.readFileSync(PF_CACHE_FILE, 'utf8'));
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function writeCache(cache: Record<string, string>): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${PF_CACHE_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(cache, null, 2), 'utf8');
    fs.renameSync(tmp, PF_CACHE_FILE);
  } catch {
    // Non-fatal cache write failure
  }
}

function extractProductId(obj: unknown): string | null {
  if (!obj || typeof obj !== 'object') return null;
  const rec = obj as Record<string, unknown>;
  const nested =
    rec['product'] && typeof rec['product'] === 'object'
      ? (rec['product'] as Record<string, unknown>)
      : rec['data'] && typeof rec['data'] === 'object'
      ? (rec['data'] as Record<string, unknown>)
      : null;
  const id = rec['id'] ?? rec['_id'] ?? nested?.['id'] ?? nested?.['_id'];
  return typeof id === 'string' && id.trim() ? id.trim() : null;
}

function extractPriceCents(obj: Record<string, unknown>): number | null {
  if (typeof obj['priceCents'] === 'number' && Number.isFinite(obj['priceCents'])) {
    return Math.round(obj['priceCents']);
  }
  if (typeof obj['price'] === 'number' && Number.isFinite(obj['price'])) {
    return Math.round(obj['price'] * 100);
  }
  return null;
}

async function pfFetch(
  apiKey: string,
  endpoint: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: unknown }> {
  const resp = await fetch(`${POCKETSFLOW_API_BASE}${endpoint}`, {
    ...init,
    signal: AbortSignal.timeout(15000),
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${apiKey}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers || {}),
    },
  });
  let data: unknown = null;
  try {
    data = await resp.json();
  } catch {
    data = null;
  }
  return { ok: resp.ok, status: resp.status, data };
}

async function resolvePocketsflowProductId(
  apiKey: string,
  order: ServerCalculatedOrder
): Promise<string> {
  const cache = readCache();
  const cachedId = cache[order.fingerprint];
  if (cachedId) return cachedId;

  // Check if an identical product & price already exists in Pocketsflow
  const listResp = await pfFetch(apiKey, '/products', { method: 'GET' });
  if (listResp.ok && listResp.data) {
    const rawList = Array.isArray(listResp.data)
      ? listResp.data
      : ((listResp.data as Record<string, unknown>)['products'] ??
        (listResp.data as Record<string, unknown>)['items'] ??
        (listResp.data as Record<string, unknown>)['data'] ??
        []);
    if (Array.isArray(rawList)) {
      const targetName = order.productTitle.toLowerCase();
      for (const entry of rawList) {
        if (!entry || typeof entry !== 'object') continue;
        const rec = entry as Record<string, unknown>;
        const name = typeof rec['name'] === 'string' ? rec['name'].trim().toLowerCase() : '';
        const priceCents = extractPriceCents(rec);
        const currency =
          typeof rec['currency'] === 'string' ? rec['currency'].toUpperCase() : 'EUR';
        if (
          name === targetName &&
          priceCents !== null &&
          Math.abs(priceCents - order.totalCents) <= 1 &&
          currency === 'EUR'
        ) {
          const foundId = extractProductId(rec);
          if (foundId) {
            cache[order.fingerprint] = foundId;
            writeCache(cache);
            return foundId;
          }
        }
      }
    }
  }

  // Otherwise create the matching product in Pocketsflow once and cache it
  const createResp = await pfFetch(apiKey, '/products', {
    method: 'POST',
    body: JSON.stringify({
      name: order.productTitle,
      description: order.description,
      price: order.totalEur,
      currency: 'EUR',
    }),
  });

  if (!createResp.ok) {
    const errObj =
      createResp.data && typeof createResp.data === 'object'
        ? (createResp.data as Record<string, unknown>)
        : null;
    const msg =
      typeof errObj?.['message'] === 'string'
        ? errObj['message']
        : typeof errObj?.['error'] === 'string'
        ? errObj['error']
        : `Pocketsflow product aanmaken mislukt (HTTP ${createResp.status}).`;
    throw new Error(msg);
  }

  const createdId = extractProductId(createResp.data);
  if (!createdId) {
    throw new Error('Pocketsflow gaf geen geldig product-ID terug.');
  }

  cache[order.fingerprint] = createdId;
  writeCache(cache);
  return createdId;
}

export async function createPocketsflowCheckoutSession(params: {
  apiKey: string;
  order: ServerCalculatedOrder;
  origin: string;
  customerEmail?: string;
}): Promise<{ id: string; url: string; referenceId: string }> {
  const { apiKey, order, origin, customerEmail } = params;
  const productId = await resolvePocketsflowProductId(apiKey, order);

  const payload: Record<string, unknown> = {
    productId,
    successUrl: `${origin}/?payment=success&order=${encodeURIComponent(order.referenceId)}#/`,
    cancelUrl: `${origin}/?payment=cancelled#/`,
    clientReferenceId: order.referenceId,
    metadata: {
      source: 'moondev',
      orderRef: order.referenceId,
      items: order.summaryText.slice(0, 450),
      totalEur: order.totalEur.toFixed(2),
      saleCode: CHRISTMAS_SALE.enabled ? CHRISTMAS_SALE.code : '',
    },
  };
  if (customerEmail) {
    payload['customerEmail'] = customerEmail;
  }

  const sessionResp = await pfFetch(apiKey, '/checkout/sessions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (!sessionResp.ok) {
    const errObj =
      sessionResp.data && typeof sessionResp.data === 'object'
        ? (sessionResp.data as Record<string, unknown>)
        : null;
    const msg =
      typeof errObj?.['message'] === 'string'
        ? errObj['message']
        : typeof errObj?.['error'] === 'string'
        ? errObj['error']
        : `Kon betaalsessie niet starten (HTTP ${sessionResp.status}).`;
    throw new Error(msg);
  }

  const data =
    sessionResp.data && typeof sessionResp.data === 'object'
      ? (sessionResp.data as Record<string, unknown>)
      : {};
  const rawUrl = typeof data['url'] === 'string' ? data['url'].trim() : '';
  const sessionId = typeof data['id'] === 'string' ? data['id'].trim() : order.referenceId;

  let safeUrl = '';
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:') {
      safeUrl = parsed.toString();
    }
  } catch {
    safeUrl = '';
  }

  if (!safeUrl) {
    throw new Error('Pocketsflow gaf geen geldige beveiligde betaallink terug.');
  }

  return { id: sessionId, url: safeUrl, referenceId: order.referenceId };
}
