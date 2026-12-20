# MoonDev deployen via GitHub → Cloudflare (`https://moondev.nl`)

1. Push deze projectmap naar **GitHub** (met de GitHub-knop in AI Studio).
2. Ga in Cloudflare naar **Workers & Pages > Create > Import a repository** en kies je GitHub-repo:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   *(Cloudflare gebruikt automatisch `wrangler.jsonc` en `cloudflare/_worker.js`.)*
3. Voeg in je Worker onder **Settings > Variables and Secrets** deze **Secret** toe (nooit in code zetten):
   - **Key:** `DISCORD_CLIENT_SECRET`
   - **Value:** je (geresette) Client Secret uit het Discord Developer Portal
   - Vink **`Secret`** aan en klik op **Add variable and deploy**.
4. Controleer in het **Discord Developer Portal > OAuth2 > Redirects** dat exact deze URL staat:
   `https://moondev.nl/auth/callback`
5. Koppel **`moondev.nl`** bij **Domains**.

*(Optioneel voor gedeelde productopslag voor alle bezoekers: maak een KV-namespace aan in **Storage & Databases > KV** en bind die onder **Settings > Bindings** als **`MOONDEV_KV`**.)*

- Publieke Client ID: `1546620903151116348` (staat al standaard ingesteld)
- Owner Discord ID's: `1356676535674998957` en `1558440311221649411`
