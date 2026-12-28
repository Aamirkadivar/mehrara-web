# MehrAra Web — Ballet Dictionary & Contemporary Dance Encyclopedia

A unified, bilingual (English & Persian, LTR & RTL) React + TypeScript + Vite web application serving all free, open-access content from the **MehrAra Ballet Dictionary** and **MehrAra Contemporary Dance Encyclopedia** mobile apps.

## Subdomain & Local Routing

At runtime, `window.location.hostname` determines which experience loads:

- `balet.<your-domain>` → **MehrAra Ballet Dictionary** (74 free entries, 9 categories, 127 illustrated plates)
- `contem.<your-domain>` → **MehrAra Contemporary Dance Encyclopedia** (59 free encyclopedia entries, 5 reading paths, 35 inline glossary terms, and all 98 illustrated contemporary movement dictionary entries)
- `localhost` / root domain → **Portal Switcher** at `/` with `/balet/*` and `/contem/*` routes for seamless local development

## Development & Build

```bash
npm install
npm run dev
npm run build
```

## Sitemaps

Static sitemaps are included in `public/`:
- `public/sitemap-balet.xml`
- `public/sitemap-contem.xml`

See [MIGRATION_AUDIT.md](./MIGRATION_AUDIT.md) for the complete free-tier content audit and zero-paid-leak verification details.
