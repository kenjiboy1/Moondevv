# MoonDev op Cloudflare (`https://moondev.nl`)

Je hebt **2 manieren** om MoonDev met werkende Discord-login en owner-rechten op `https://moondev.nl` te zetten:

## Optie 1: 1 commando op je bestaande `moondev` Worker (aanbevolen in 2026)

Cloudflare's nieuwe dashboard-uploader (*Workers Upload and deploy*) ondersteunt alleen statische bestanden (geen Secrets, geen `_worker.js`). Met Wrangler upgrade je jouw bestaande **`moondev`** Worker direct naar **Worker + Static Assets**:

```bash
npm install
npx wrangler login
npm run deploy:cloudflare
npx wrangler secret put DISCORD_CLIENT_SECRET -c cloudflare/wrangler.jsonc
```

Klaar! Daarna werkt:
- `https://moondev.nl` (volledige snelle site + sneeuw + banner + Today Remake)
- `https://moondev.nl/api/auth/status` (geeft JSON terug)
- Discord login met owner-ID's **`1356676535674998957`** en **`1558440311221649411`**

*(Zorg in het Discord Developer Portal > OAuth2 > Redirects dat exact `https://moondev.nl/auth/callback` staat. Gebruik je geresette `DISCORD_CLIENT_SECRET`.)*

## Optie 2: Via browser met `moondev-cloudflare.zip` (Cloudflare Pages)

Gebruik dit alleen in **Cloudflare Pages** (dus niet in *Workers Upload and deploy*):
1. Ga naar **Workers & Pages > Create** → klik onderaan op **"Looking to deploy Pages? Get started"** → **Use direct upload**.
2. Sleep **`moondev-cloudflare.zip`** (0,90 MB, 8 bestanden incl. `_worker.js`) erin en klik op **Deploy site**.
3. Voeg bij **Settings > Variables and Secrets** **`DISCORD_CLIENT_SECRET`** toe als **Secret** en upload de ZIP 1x opnieuw zodat de Secret actief wordt.
4. Koppel **`moondev.nl`** bij **Custom domains** (haal hem eerst alleen even los bij de oude static Worker onder *Domains*; je DNS blijft intact).

## Optioneel: gedeelde productopslag voor alle bezoekers (`MOONDEV_KV`)

Maak in Cloudflare **Storage & Databases > KV** een namespace aan en bind die als **`MOONDEV_KV`** in **Settings > Bindings** (en doe één keer opnieuw een deploy). Zonder `MOONDEV_KV` worden owner-toevoegingen lokaal in de browser opgeslagen.
