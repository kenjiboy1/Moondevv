/**
 * MoonDev Cloudflare Pages Advanced Mode Worker (_worker.js)
 * Provides real server-side Discord OAuth2 login (zero secrets in frontend code)
 * and optional persistent product management via Cloudflare KV binding `MOONDEV_KV`.
 *
 * Required Cloudflare Pages secret:
 *   DISCORD_CLIENT_SECRET  (set in Dashboard > Settings > Variables and Secrets > Encrypt)
 *
 * Optional Cloudflare Pages variables / bindings:
 *   DISCORD_CLIENT_ID      (defaults to 1546620903151116348)
 *   APP_URL                (defaults to incoming request origin, e.g. https://moondev.nl)
 *   OWNER_DISCORD_IDS      (extra comma-separated owner IDs)
 *   MOONDEV_KV             (optional KV namespace binding for global product persistence)
 */

const DEFAULT_CLIENT_ID = '1546620903151116348';
const DEFAULT_OWNER_IDS = ['1356676535674998957', '1558440311221649411'];
const STATE_COOKIE = 'moondev_oauth_state';
const SESSION_COOKIE = 'moondev_session';
const KV_PRODUCTS_KEY = 'products_v1';
const KV_DELETED_SEEDS_KEY = 'products_deleted_seeds_v1';
const KV_PF_CACHE_KEY = 'pocketsflow_map_v1';
const POCKETSFLOW_API_BASE = 'https://api.pocketsflow.com';
const CHRISTMAS_SALE = { enabled: true, percent: 20, code: 'KERST20' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MEMORY_PF_CACHE = {};
const STATE_TTL_SEC = 600; // 10 minutes
const SESSION_TTL_SEC = 7 * 24 * 60 * 60; // 7 days

const SEED_PRODUCTS = [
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
        code: "Config = {}\nConfig.Name = 'TODAY'\nConfig.Accent = '#2563EB'",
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
        code: "Config = {}\nConfig.Name = 'Foxility Testserver'\nConfig.Version = 'OG'",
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

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function randomHex(byteLength = 24) {
  const buf = new Uint8Array(byteLength);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function getHmacKey(secret) {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(`moondev-edge-v1:${secret}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function signToken(payload, secret) {
  const data = bytesToBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await getHmacKey(secret);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(data)));
  return `${data}.${bytesToBase64Url(sig)}`;
}

async function verifyToken(token, secret) {
  if (!token || !secret || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  try {
    const key = await getHmacKey(secret);
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlToBytes(sig),
      encoder.encode(data)
    );
    if (!ok) return null;
    const payload = JSON.parse(decoder.decode(base64UrlToBytes(data)));
    if (!payload || typeof payload.exp !== 'number' || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader) {
  const map = {};
  if (!cookieHeader) return map;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) map[key] = decodeURIComponent(val);
  }
  return map;
}

function buildCookie(name, value, maxAge, path = '/') {
  return `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=${path}; HttpOnly; Secure; SameSite=Lax`;
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function getOwnerIds(env) {
  const extra = String(env.OWNER_DISCORD_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter((id) => /^\d{15,22}$/.test(id));
  return new Set([...DEFAULT_OWNER_IDS, ...extra]);
}

function getClientId(env) {
  return String(env.DISCORD_CLIENT_ID || DEFAULT_CLIENT_ID).trim();
}

function getClientSecret(env) {
  return String(env.DISCORD_CLIENT_SECRET || '').trim();
}

function getAppOrigin(request, env) {
  const configured = String(env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // Fall back to incoming request origin
    }
  }
  return new URL(request.url).origin;
}

function buildAvatarUrl(id, avatar) {
  if (avatar && /^[a-zA-Z0-9_]+$/.test(avatar)) {
    const ext = avatar.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${encodeURIComponent(id)}/${encodeURIComponent(avatar)}.${ext}?size=128`;
  }
  try {
    const idx = Number((BigInt(id) >> 22n) % 6n);
    return `https://cdn.discordapp.com/embed/avatars/${idx}.png`;
  } catch {
    return 'https://cdn.discordapp.com/embed/avatars/0.png';
  }
}

function renderCallbackHtml(success, errorMessage) {
  const payload = success
    ? { type: 'OAUTH_AUTH_SUCCESS' }
    : { type: 'OAUTH_AUTH_ERROR', error: errorMessage || 'Inloggen mislukt' };
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const statusText = success
    ? 'Ingelogd met Discord. Dit venster sluit automatisch.'
    : 'Inloggen mislukt. Je kunt dit venster sluiten en het opnieuw proberen.';
  return `<!doctype html>
<html lang="nl">
  <head>
    <meta charset="utf-8" />
    <title>MoonDev Discord OAuth</title>
    <style>
      body { background:#09090B; color:#F4F4F5; font-family: system-ui, sans-serif; display:flex; align-items:center; justify-content:center; min-height:100vh; margin:0; text-align:center; padding:24px; }
    </style>
  </head>
  <body>
    <script>
      (function () {
        var msg = ${safeJson};
        if (window.opener) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = '/';
        }
      })();
    </script>
    <p>${statusText}</p>
  </body>
</html>`;
}

function sanitizeUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/assets/aistudio/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return trimmed;
  } catch {
    // Reject invalid URL
  }
  return undefined;
}

function sanitizeDataImage(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return undefined;
  const match = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.exec(trimmed);
  if (!match) return undefined;
  if (trimmed.length > 2_000_000) return undefined; // ~1.5 MB max in KV JSON
  return trimmed;
}

function makeSlug(name) {
  const base = String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${base || 'product'}-${randomHex(3)}`;
}

async function readDeletedSeeds(env) {
  if (!env.MOONDEV_KV) return new Set();
  try {
    const raw = await env.MOONDEV_KV.get(KV_DELETED_SEEDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

async function readKvProducts(env) {
  if (!env.MOONDEV_KV) return SEED_PRODUCTS;
  try {
    const raw = await env.MOONDEV_KV.get(KV_PRODUCTS_KEY);
    if (!raw) return SEED_PRODUCTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SEED_PRODUCTS;
    const deletedSeeds = await readDeletedSeeds(env);
    const existingIds = new Set(parsed.map((p) => p && p.id));
    const missing = SEED_PRODUCTS.filter(
      (p) => !existingIds.has(p.id) && !deletedSeeds.has(p.id)
    );
    return missing.length > 0 ? [...parsed, ...missing] : parsed;
  } catch {
    return SEED_PRODUCTS;
  }
}

async function writeKvProducts(env, products) {
  if (!env.MOONDEV_KV) return false;
  await env.MOONDEV_KV.put(KV_PRODUCTS_KEY, JSON.stringify(products));
  return true;
}

function buildProduct(input) {
  const kind = input?.kind === 'remake' ? 'remake' : 'script';
  const name = String(input?.name || '').trim();
  const description = String(input?.description || '').trim();
  if (name.length < 2 || name.length > 80) {
    throw new Error('Naam moet tussen 2 en 80 tekens zijn.');
  }
  if (description.length < 4 || description.length > 2000) {
    throw new Error('Beschrijving moet tussen 4 en 2000 tekens zijn.');
  }

  const allowedCats = [
    'Voertuigen',
    'Karakter & UI',
    'Politie & Hulpdiensten',
    'Economie',
    'Core & Infra',
    'Remakes',
  ];
  const category =
    kind === 'remake'
      ? 'Remakes'
      : allowedCats.includes(input?.category)
      ? input.category
      : 'Voertuigen';

  const allowedFw = ['QBCore', 'ESX', 'Qbox', 'Standalone'];
  const frameworks = Array.isArray(input?.frameworks)
    ? input.frameworks.filter((f) => allowedFw.includes(f))
    : [];
  const finalFrameworks = frameworks.length > 0 ? frameworks : ['Standalone'];

  const priceLocked = Number(input?.priceLocked);
  const priceUnlocked = Number(input?.priceUnlocked);
  if (!Number.isFinite(priceLocked) || priceLocked < 0 || priceLocked > 5000) {
    throw new Error('Ongeldige Locked / Escrow prijs.');
  }
  if (!Number.isFinite(priceUnlocked) || priceUnlocked < 0 || priceUnlocked > 5000) {
    throw new Error('Ongeldige Unlocked / Open Source prijs.');
  }

  const imageUrl = sanitizeDataImage(input?.imageDataUrl) || sanitizeUrl(input?.imageUrl);
  const slug = makeSlug(name);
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
    version: 'v1.0.0',
    resmonIdle: '0.00ms',
    resmonActive: '0.01ms',
    frameworks: finalFrameworks,
    dependencies: ['Geen verplichte dependencies'],
    priceEscrow: Math.round(priceLocked * 100) / 100,
    priceOpenSource: Math.round(priceUnlocked * 100) / 100,
    featured: kind === 'script',
    updatedAt,
    imageUrl,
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
        code: `Config = {}\nConfig.Name = '${name.replace(/'/g, '')}'\nConfig.Locale = 'nl'`,
      },
    ],
    changelog: [
      {
        version: 'v1.0.0',
        date: updatedAt,
        changes: [`Eerste release van ${name}`],
      },
    ],
    previewVariant: 'hud',
  };
}

function isSameOrigin(request, expectedOrigin) {
  const origin = request.headers.get('Origin');
  return Boolean(origin && origin === expectedOrigin);
}

function getSaleCents(basePrice, salePriceOverride) {
  const baseCents = Math.max(0, Math.round(Number(basePrice || 0) * 100));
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

function calculateEdgeOrder(rawItems, catalog) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('Je winkelwagen is leeg.');
  }
  if (rawItems.length > 25) {
    throw new Error('Te veel producten in één bestelling.');
  }

  const validFw = new Set(['QBCore', 'ESX', 'Qbox', 'Standalone']);
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const seen = new Set();
  const lines = [];

  for (const raw of rawItems) {
    if (!raw || typeof raw !== 'object') continue;
    const scriptId = typeof raw.scriptId === 'string' ? raw.scriptId.trim() : '';
    if (!scriptId || seen.has(scriptId)) continue;
    const product = byId.get(scriptId);
    if (!product) {
      throw new Error('Een product in je winkelwagen bestaat niet meer.');
    }
    seen.add(scriptId);

    const license =
      !product.singlePrice && raw.license === 'opensource' ? 'opensource' : 'escrow';
    const framework = validFw.has(raw.framework) ? raw.framework : 'Standalone';
    const basePrice =
      !product.singlePrice && license === 'opensource'
        ? product.priceOpenSource
        : product.priceEscrow;
    const baseCents = Math.max(0, Math.round(Number(basePrice || 0) * 100));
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

  const fingerprint = `${lines
    .map((l) => `${l.scriptId}:${l.licenseLabel}`)
    .sort()
    .join('|')}@${totalCents}`;
  const referenceId = `md_${randomHex(6)}`;
  const productTitle =
    lines.length === 1
      ? `MoonDev - ${lines[0].name} (${lines[0].licenseLabel})`
      : `MoonDev Bundel (${lines.length} producten)`;
  const summaryText = lines
    .map((l) => `${l.name} (${l.licenseLabel}, ${l.framework})`)
    .join(' + ');

  return {
    referenceId,
    fingerprint,
    productTitle,
    description: `${summaryText}. Directe digitale bestelling via moondev.nl.`.slice(0, 480),
    totalCents,
    totalEur: Number((totalCents / 100).toFixed(2)),
    summaryText,
  };
}

async function readPfCache(env) {
  if (env.MOONDEV_KV) {
    try {
      const raw = await env.MOONDEV_KV.get(KV_PF_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // Ignore KV cache error
    }
  }
  return { ...MEMORY_PF_CACHE };
}

async function writePfCache(env, cache) {
  Object.assign(MEMORY_PF_CACHE, cache);
  if (env.MOONDEV_KV) {
    try {
      await env.MOONDEV_KV.put(KV_PF_CACHE_KEY, JSON.stringify(cache));
    } catch {
      // Ignore KV cache write failure
    }
  }
}

function extractPfProductId(obj) {
  if (!obj || typeof obj !== 'object') return null;
  const nested =
    (obj.product && typeof obj.product === 'object' && obj.product) ||
    (obj.data && typeof obj.data === 'object' && obj.data) ||
    null;
  const id = obj.id ?? obj._id ?? nested?.id ?? nested?._id;
  return typeof id === 'string' && id.trim() ? id.trim() : null;
}

async function pfRequest(apiKey, endpoint, init = {}) {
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
  let data = null;
  try {
    data = await resp.json();
  } catch {
    data = null;
  }
  return { ok: resp.ok, status: resp.status, data };
}

async function resolveEdgePfProductId(env, apiKey, order) {
  const cache = await readPfCache(env);
  if (cache[order.fingerprint]) return cache[order.fingerprint];

  const listResp = await pfRequest(apiKey, '/products', { method: 'GET' });
  if (listResp.ok && listResp.data) {
    const rawList = Array.isArray(listResp.data)
      ? listResp.data
      : listResp.data.products ?? listResp.data.items ?? listResp.data.data ?? [];
    if (Array.isArray(rawList)) {
      const targetName = order.productTitle.toLowerCase();
      for (const rec of rawList) {
        if (!rec || typeof rec !== 'object') continue;
        const name = typeof rec.name === 'string' ? rec.name.trim().toLowerCase() : '';
        const cents =
          typeof rec.priceCents === 'number'
            ? Math.round(rec.priceCents)
            : typeof rec.price === 'number'
            ? Math.round(rec.price * 100)
            : null;
        const currency = typeof rec.currency === 'string' ? rec.currency.toUpperCase() : 'EUR';
        if (
          name === targetName &&
          cents !== null &&
          Math.abs(cents - order.totalCents) <= 1 &&
          currency === 'EUR'
        ) {
          const foundId = extractPfProductId(rec);
          if (foundId) {
            cache[order.fingerprint] = foundId;
            await writePfCache(env, cache);
            return foundId;
          }
        }
      }
    }
  }

  const createResp = await pfRequest(apiKey, '/products', {
    method: 'POST',
    body: JSON.stringify({
      name: order.productTitle,
      description: order.description,
      price: order.totalEur,
      currency: 'EUR',
    }),
  });
  if (!createResp.ok) {
    const msg =
      createResp.data?.message ||
      createResp.data?.error ||
      `Pocketsflow product aanmaken mislukt (HTTP ${createResp.status}).`;
    throw new Error(String(msg));
  }
  const createdId = extractPfProductId(createResp.data);
  if (!createdId) {
    throw new Error('Pocketsflow gaf geen geldig product-ID terug.');
  }
  cache[order.fingerprint] = createdId;
  await writePfCache(env, cache);
  return createdId;
}

async function getAuthenticatedUser(request, env) {
  const secret = getClientSecret(env);
  if (!secret) return null;
  const cookies = parseCookies(request.headers.get('Cookie'));
  const session = await verifyToken(cookies[SESSION_COOKIE], secret);
  if (!session || !session.user?.id) return null;
  const ownerIds = getOwnerIds(env);
  return {
    id: String(session.user.id),
    username: String(session.user.username || ''),
    globalName: String(session.user.globalName || session.user.username || ''),
    avatarUrl: String(session.user.avatarUrl || ''),
    isOwner: ownerIds.has(String(session.user.id)),
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const origin = getAppOrigin(request, env);
    const redirectUri = `${origin}/auth/callback`;
    const clientId = getClientId(env);
    const clientSecret = getClientSecret(env);
    const configured = Boolean(clientId && clientSecret);
    const kvEnabled = Boolean(env.MOONDEV_KV);

    // 1. Auth URL
    if (pathname === '/api/auth/url' && request.method === 'GET') {
      if (!configured) {
        return jsonResponse(
          {
            error:
              'Voeg DISCORD_CLIENT_SECRET toe in Cloudflare Pages > Settings > Variables and Secrets (als Secret).',
          },
          500
        );
      }
      const state = randomHex(24);
      const stateToken = await signToken(
        { state, exp: Date.now() + STATE_TTL_SEC * 1000 },
        clientSecret
      );
      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'identify',
        state,
        prompt: 'consent',
      });
      return jsonResponse(
        { url: `https://discord.com/oauth2/authorize?${params.toString()}` },
        200,
        { 'Set-Cookie': buildCookie(STATE_COOKIE, stateToken, STATE_TTL_SEC, '/auth/callback') }
      );
    }

    // 2. OAuth Callback
    if (
      (pathname === '/auth/callback' || pathname === '/auth/callback/') &&
      request.method === 'GET'
    ) {
      const clearState = buildCookie(STATE_COOKIE, '', 0, '/auth/callback');
      const error = url.searchParams.get('error');
      const code = url.searchParams.get('code');
      const incomingState = url.searchParams.get('state');
      const cookies = parseCookies(request.headers.get('Cookie'));
      const verifiedState = await verifyToken(cookies[STATE_COOKIE], clientSecret);

      if (
        !configured ||
        error ||
        !code ||
        !incomingState ||
        !verifiedState ||
        verifiedState.state !== incomingState
      ) {
        return new Response(
          renderCallbackHtml(false, error || 'Ongeldige of verlopen OAuth-sessie'),
          {
            status: 400,
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'Cache-Control': 'no-store',
              'Set-Cookie': clearState,
            },
          }
        );
      }

      try {
        const tokenResp = await fetch('https://discord.com/api/oauth2/token', {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            grant_type: 'authorization_code',
            client_id: clientId,
            client_secret: clientSecret,
            code,
            redirect_uri: redirectUri,
          }),
        });
        const tokenData = await tokenResp.json();
        if (!tokenResp.ok || !tokenData.access_token) {
          throw new Error(tokenData.error_description || tokenData.error || 'Token exchange mislukt');
        }

        const meResp = await fetch('https://discord.com/api/users/@me', {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        if (!meResp.ok) throw new Error('Kon Discord-profiel niet ophalen');
        const me = await meResp.json();

        const ownerIds = getOwnerIds(env);
        const user = {
          id: String(me.id),
          username: String(me.username || ''),
          globalName: String(me.global_name || me.username || ''),
          avatarUrl: buildAvatarUrl(String(me.id), me.avatar),
          isOwner: ownerIds.has(String(me.id)),
        };

        const sessionToken = await signToken(
          { user, exp: Date.now() + SESSION_TTL_SEC * 1000 },
          clientSecret
        );

        const headers = new Headers({
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        headers.append('Set-Cookie', clearState);
        headers.append('Set-Cookie', buildCookie(SESSION_COOKIE, sessionToken, SESSION_TTL_SEC, '/'));

        return new Response(renderCallbackHtml(true), { status: 200, headers });
      } catch {
        return new Response(renderCallbackHtml(false, 'Kon niet verbinden met Discord'), {
          status: 500,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'Set-Cookie': clearState,
          },
        });
      }
    }

    // 3. Auth status
    if (pathname === '/api/auth/status' && request.method === 'GET') {
      const user = await getAuthenticatedUser(request, env);
      return jsonResponse({
        connected: Boolean(user),
        configured,
        redirectUri,
        user,
        storageMode: kvEnabled ? 'kv' : 'local',
      });
    }

    // 4. Logout
    if (pathname === '/api/auth/logout' && request.method === 'POST') {
      if (!isSameOrigin(request, origin)) {
        return jsonResponse({ error: 'Ongeldige herkomst.' }, 403);
      }
      return jsonResponse(
        { ok: true },
        200,
        { 'Set-Cookie': buildCookie(SESSION_COOKIE, '', 0, '/') }
      );
    }

    // 5. Public products listing
    if (pathname === '/api/products' && request.method === 'GET') {
      const products = await readKvProducts(env);
      return jsonResponse({ products, storageMode: kvEnabled ? 'kv' : 'local' });
    }

    // 6. Owner-only create product
    if (pathname === '/api/products' && request.method === 'POST') {
      if (!isSameOrigin(request, origin)) {
        return jsonResponse({ error: 'Ongeldige herkomst.' }, 403);
      }
      const user = await getAuthenticatedUser(request, env);
      if (!user) return jsonResponse({ error: 'Je moet eerst inloggen met Discord.' }, 401);
      if (!user.isOwner) {
        return jsonResponse({ error: 'Alleen website-owners mogen producten beheren.' }, 403);
      }
      if (!kvEnabled) {
        return jsonResponse({ error: 'KV_NOT_BOUND' }, 503);
      }
      try {
        const body = await request.json();
        const product = buildProduct(body);
        const products = await readKvProducts(env);
        products.unshift(product);
        await writeKvProducts(env, products);
        return jsonResponse({ product, products, storageMode: 'kv' }, 201);
      } catch (err) {
        return jsonResponse(
          { error: err instanceof Error ? err.message : 'Kon product niet opslaan.' },
          400
        );
      }
    }

    // 7. Owner-only delete product
    if (pathname.startsWith('/api/products/') && request.method === 'DELETE') {
      if (!isSameOrigin(request, origin)) {
        return jsonResponse({ error: 'Ongeldige herkomst.' }, 403);
      }
      const user = await getAuthenticatedUser(request, env);
      if (!user) return jsonResponse({ error: 'Je moet eerst inloggen met Discord.' }, 401);
      if (!user.isOwner) {
        return jsonResponse({ error: 'Alleen website-owners mogen producten beheren.' }, 403);
      }
      if (!kvEnabled) {
        return jsonResponse({ error: 'KV_NOT_BOUND' }, 503);
      }
      const id = decodeURIComponent(pathname.slice('/api/products/'.length));
      const products = await readKvProducts(env);
      const next = products.filter((p) => p.id !== id);
      if (next.length === products.length) {
        return jsonResponse({ error: 'Product niet gevonden.' }, 404);
      }
      await writeKvProducts(env, next);
      if (SEED_PRODUCTS.some((p) => p.id === id)) {
        const deletedSeeds = await readDeletedSeeds(env);
        deletedSeeds.add(id);
        await env.MOONDEV_KV.put(KV_DELETED_SEEDS_KEY, JSON.stringify([...deletedSeeds]));
      }
      return jsonResponse({ ok: true, products: next, storageMode: 'kv' });
    }

    // 8. Public payment status (never leaks API key)
    if (pathname === '/api/payments/status' && request.method === 'GET') {
      const apiKey = String(env.POCKETSFLOW_API_KEY || '').trim();
      return jsonResponse({ configured: Boolean(apiKey), provider: 'pocketsflow' });
    }

    // 9. Hosted Pocketsflow checkout session (server-side pricing only)
    if (pathname === '/api/checkout' && request.method === 'POST') {
      if (!isSameOrigin(request, origin)) {
        return jsonResponse({ error: 'Ongeldige herkomst.' }, 403);
      }
      const apiKey = String(env.POCKETSFLOW_API_KEY || '').trim();
      if (!apiKey) {
        return jsonResponse(
          {
            error: 'POCKETSFLOW_NOT_CONFIGURED',
            message:
              'Betalingen zijn nog niet actief. Voeg POCKETSFLOW_API_KEY toe in Cloudflare Workers > Variables and Secrets (als Secret).',
          },
          503
        );
      }
      try {
        const body = await request.json();
        const rawEmail = typeof body?.customerEmail === 'string' ? body.customerEmail.trim() : '';
        if (rawEmail && (rawEmail.length > 254 || !EMAIL_RE.test(rawEmail))) {
          return jsonResponse(
            { error: 'INVALID_EMAIL', message: 'Vul een geldig e-mailadres in of laat het veld leeg.' },
            400
          );
        }

        const products = await readKvProducts(env);
        const order = calculateEdgeOrder(body?.items, products);
        const productId = await resolveEdgePfProductId(env, apiKey, order);

        const payload = {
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
        if (rawEmail) payload.customerEmail = rawEmail;

        const sessionResp = await pfRequest(apiKey, '/checkout/sessions', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        if (!sessionResp.ok) {
          const msg =
            sessionResp.data?.message ||
            sessionResp.data?.error ||
            `Kon betaalsessie niet starten (HTTP ${sessionResp.status}).`;
          throw new Error(String(msg));
        }

        let safeUrl = '';
        try {
          const parsed = new URL(String(sessionResp.data?.url || '').trim());
          if (parsed.protocol === 'https:') safeUrl = parsed.toString();
        } catch {
          safeUrl = '';
        }
        if (!safeUrl) {
          throw new Error('Pocketsflow gaf geen geldige beveiligde betaallink terug.');
        }

        return jsonResponse(
          {
            id: String(sessionResp.data?.id || order.referenceId),
            url: safeUrl,
            referenceId: order.referenceId,
            totalEur: order.totalEur,
          },
          201
        );
      } catch (err) {
        return jsonResponse(
          {
            error: 'CHECKOUT_FAILED',
            message:
              err instanceof Error
                ? err.message
                : 'Kon de betaling niet starten. Probeer het opnieuw.',
          },
          400
        );
      }
    }

    // Static assets (HTML, CSS, JS, images)
    return env.ASSETS.fetch(request);
  },
};
