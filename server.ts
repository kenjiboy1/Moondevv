import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response, type NextFunction } from 'express';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  buildDiscordAvatarUrl,
  consumeOAuthState,
  createOAuthState,
  deleteSession,
  getDiscordClientId,
  getDiscordClientSecret,
  getRedirectUri,
  getSession,
  isAllowedRequestOrigin,
  isOwnerDiscordId,
  renderOAuthCallbackHtml,
  saveSession,
} from './server/oauthHelpers.ts';
import {
  UPLOADS_DIR,
  buildProductFromInput,
  loadProducts,
  resolveUploadedFile,
  saveProducts,
} from './server/productStore.ts';
import { getExpectedOrigin } from './server/oauthHelpers.ts';
import {
  calculateServerOrder,
  createPocketsflowCheckoutSession,
  getPocketsflowApiKey,
  validateCheckoutEmail,
} from './server/pocketsflow.ts';

const DISCORD_AUTHORIZE_URL = 'https://discord.com/oauth2/authorize';
const DISCORD_TOKEN_URL = 'https://discord.com/api/oauth2/token';
const DISCORD_ME_URL = 'https://discord.com/api/users/@me';
const DISCORD_SCOPE = 'identify';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '6mb' }));
app.use(cookieParser());

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/',
};

const STATE_COOKIE_BASE = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/auth/callback',
};

function requireSameOrigin(req: Request, res: Response, next: NextFunction) {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Ongeldige herkomst (CSRF-beveiliging).' });
    return;
  }
  next();
}

function requireOwner(req: Request, res: Response, next: NextFunction) {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const session = getSession(sid);
  if (!session) {
    res.status(401).json({ error: 'Je moet eerst inloggen met Discord.' });
    return;
  }
  if (!isOwnerDiscordId(session.user.id)) {
    res.status(403).json({ error: 'Alleen website-owners mogen producten beheren.' });
    return;
  }
  next();
}

// 1. Return Discord OAuth2 authorization URL directly for popup login
app.get('/api/auth/url', (_req, res) => {
  const clientId = getDiscordClientId();
  const clientSecret = getDiscordClientSecret();
  if (!clientId || !clientSecret) {
    res.status(500).json({
      error:
        'Discord OAuth is nog niet ingesteld. Voeg DISCORD_CLIENT_ID en DISCORD_CLIENT_SECRET toe in Settings > Secrets.',
    });
    return;
  }

  const { state, nonce } = createOAuthState();
  res.cookie(STATE_COOKIE_NAME, nonce, {
    ...STATE_COOKIE_BASE,
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getRedirectUri('/auth/callback'),
    response_type: 'code',
    scope: DISCORD_SCOPE,
    state,
    prompt: 'consent',
  });
  res.json({ url: `${DISCORD_AUTHORIZE_URL}?${params.toString()}` });
});

// 2. Callback handler (with and without trailing slash)
app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
  const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
  const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
  const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
  const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

  res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

  if (error || !code || !consumeOAuthState(state, stateNonce)) {
    res
      .status(400)
      .type('html')
      .send(renderOAuthCallbackHtml(false, error || 'Ongeldige of verlopen OAuth-state'));
    return;
  }

  try {
    const tokenResp = await fetch(DISCORD_TOKEN_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: getDiscordClientId(),
        client_secret: getDiscordClientSecret(),
        code,
        redirect_uri: getRedirectUri('/auth/callback'),
      }),
    });

    const tokenData = (await tokenResp.json()) as {
      access_token?: string;
      error?: string;
      error_description?: string;
    };
    if (!tokenResp.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || tokenData.error || 'Token exchange mislukt');
    }

    const meResp = await fetch(DISCORD_ME_URL, {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    });
    if (!meResp.ok) {
      throw new Error('Kon Discord-profiel niet ophalen');
    }
    const me = (await meResp.json()) as {
      id: string;
      username: string;
      global_name?: string | null;
      avatar?: string | null;
    };

    const user = {
      id: me.id,
      username: me.username,
      globalName: me.global_name || me.username,
      avatarUrl: buildDiscordAvatarUrl(me.id, me.avatar),
      isOwner: isOwnerDiscordId(me.id),
    };

    const sessionId = crypto.randomBytes(32).toString('hex');
    saveSession(sessionId, tokenData.access_token, user);

    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      ...BASE_COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.type('html').send(renderOAuthCallbackHtml(true));
  } catch (err) {
    console.error('Discord OAuth callback error:', err);
    res
      .status(500)
      .type('html')
      .send(renderOAuthCallbackHtml(false, 'Kon niet verbinden met Discord'));
  }
});

// 3. Current auth status + Discord user profile
app.get('/api/auth/status', (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const session = getSession(sid);
  const configured = Boolean(getDiscordClientId() && getDiscordClientSecret());
  res.json({
    connected: Boolean(session),
    configured,
    redirectUri: getRedirectUri('/auth/callback'),
    user: session
      ? {
          ...session.user,
          isOwner: isOwnerDiscordId(session.user.id),
        }
      : null,
    storageMode: 'server',
  });
});

// 4. Logout (CSRF origin check enforced)
app.post('/api/auth/logout', requireSameOrigin, (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  deleteSession(sid);
  res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
  res.json({ ok: true });
});

// 5. Public products listing
app.get('/api/products', (_req, res) => {
  res.json({ products: loadProducts(), storageMode: 'server' });
});

// 6. Serve uploaded product images safely
app.get('/api/uploads/:filename', (req, res) => {
  const filename = String(req.params['filename'] || '');
  const resolved = resolveUploadedFile(filename);
  if (!resolved) {
    res.status(404).end();
    return;
  }
  res.sendFile(resolved);
});

// 7. Owner-only create product (Scripts or Remakes)
app.post('/api/products', requireSameOrigin, requireOwner, (req, res) => {
  try {
    const product = buildProductFromInput(req.body || {});
    const products = loadProducts();
    products.unshift(product);
    saveProducts(products);
    res.status(201).json({ product, products });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Kon product niet opslaan.',
    });
  }
});

// 8. Owner-only delete product
app.delete('/api/products/:id', requireSameOrigin, requireOwner, (req, res) => {
  const id = String(req.params['id'] || '');
  const products = loadProducts();
  const target = products.find((p) => p.id === id);
  if (!target) {
    res.status(404).json({ error: 'Product niet gevonden.' });
    return;
  }

  // Safely clean up uploaded file if it was stored locally in uploads/
  if (target.imageUrl && target.imageUrl.startsWith('/api/uploads/')) {
    const fname = target.imageUrl.replace('/api/uploads/', '');
    const filePath = resolveUploadedFile(fname);
    if (filePath && filePath.startsWith(UPLOADS_DIR + path.sep)) {
      try {
        fs.unlinkSync(filePath);
      } catch {
        // Ignore cleanup failure
      }
    }
  }

  const next = products.filter((p) => p.id !== id);
  saveProducts(next);
  res.json({ ok: true, products: next });
});

// 9. Public payment configuration status (never leaks secrets)
app.get('/api/payments/status', (_req, res) => {
  res.json({
    configured: Boolean(getPocketsflowApiKey()),
    provider: 'pocketsflow',
  });
});

// 10. Create hosted Pocketsflow checkout session using server-side pricing
app.post('/api/checkout', requireSameOrigin, async (req, res) => {
  const apiKey = getPocketsflowApiKey();
  if (!apiKey) {
    res.status(503).json({
      error: 'POCKETSFLOW_NOT_CONFIGURED',
      message:
        'Betalingen zijn nog niet actief. Voeg POCKETSFLOW_API_KEY toe in Settings > Secrets.',
    });
    return;
  }

  try {
    const body = (req.body || {}) as Record<string, unknown>;
    const customerEmail = validateCheckoutEmail(body['customerEmail']);
    const products = loadProducts();
    const order = calculateServerOrder(body['items'], products);
    const origin = getExpectedOrigin();

    const session = await createPocketsflowCheckoutSession({
      apiKey,
      order,
      origin,
      customerEmail,
    });

    res.status(201).json({
      id: session.id,
      url: session.url,
      referenceId: session.referenceId,
      totalEur: order.totalEur,
    });
  } catch (err) {
    console.error('Checkout error:', err instanceof Error ? err.message : err);
    res.status(400).json({
      error: 'CHECKOUT_FAILED',
      message:
        err instanceof Error
          ? err.message
          : 'Kon de betaling niet starten. Probeer het opnieuw.',
    });
  }
});

async function startServer() {
  const port = Number(process.env['PORT'] || 3000);
  if (process.env['NODE_ENV'] !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
  app.listen(port, '0.0.0.0', () => {
    console.log(`MoonDev server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
