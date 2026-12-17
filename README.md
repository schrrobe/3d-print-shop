# 3D Print Shop

DSGVO-konformer Onlineshop für 3D-Druck-Artikel: konfigurierbare Standardprodukte mit
Live-3D-Farbvorschau, Upload eigener Modelle mit individuellem Angebot & Zahlungslink,
Support-Ticketsystem mit Token-Zugriff und Inbound-E-Mail-Antworten (Brevo Inbound Parsing),
Adminbereich mit Rollen, Drucker-/Produktionsverwaltung, interne Rechnungserstellung.

## Tech-Stack

Monorepo (pnpm workspaces + Turborepo) · Nuxt 4 (Vue 3, TypeScript, Vite, SSR) ·
Tailwind CSS 4 (CSS-first Design-Tokens) · Radix Vue · Storybook 9 · GSAP + ScrollTrigger ·
three.js (GLB-Viewer) · vue-i18n (de/en/pl/fr/nl/cs) · Express 5 + TypeScript ·
PostgreSQL 16 + Prisma 6 · Zod · Brevo (SMTP) · Stripe · Bitcoin-Provider-Abstraktion ·
Vitest · Playwright · GitHub Actions.

Struktur und Details: [docs/architecture.md](docs/architecture.md)

## Setup

Voraussetzungen: **Node 24** (`.tool-versions` für asdf liegt bei), **pnpm 11**, **Docker**.

```bash
pnpm install
cp .env.example .env          # Platzhalter — niemals echte Secrets committen
cp .env.example apps/api/.env

pnpm db:up                    # PostgreSQL (Docker, Port 15433) + Mailpit (http://localhost:8025)
pnpm db:migrate               # Prisma-Migrationen
ALLOW_DEMO_SEED=true pnpm db:seed  # Beispieldaten (nur Entwicklung/CI)

pnpm dev                      # web: http://localhost:3000 · api: http://localhost:3001
```

**Admin-Login (Seed, nur Entwicklung):** `admin@example.com` / `admin-dev-password`
→ http://localhost:3000/admin

## Environment-Variablen

Alle Variablen mit Erklärung in [`.env.example`](.env.example). Wichtige Gruppen:
`DATABASE_URL` · `JWT_SECRET`/`COOKIE_SECURE` (Sessions) · `DOCUMENT_NUMBER_KEY`
(verschleiert RE/REK/VER/TIC-Nummern; nie ändern) · `SMTP_*`/`EMAIL_FROM`
(E-Mails; leer = Dev-Log-Modus) · `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` (leer =
Mock-Modus außerhalb Produktion) · `BITCOIN_ENABLED`/`BITCOIN_PROVIDER`/`BITCOIN_XPUB` ·
`BOOTSTRAP_ADMIN_*` (einmaliger Produktions-Admin) · `BANK_*` (Bankdaten) ·
`NUXT_PUBLIC_GA4_MEASUREMENT_ID`/`NUXT_PUBLIC_META_PIXEL_ID` (Tracking — lädt nur nach
Consent-Opt-in) · `UPLOAD_DIR`/`INVOICE_DIR`.

## Skripte

| Befehl                                                      | Zweck                                                                        |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `pnpm dev`                                                  | web + api parallel (Turbo)                                                   |
| `pnpm lint` / `pnpm typecheck`                              | ESLint / tsc & vue-tsc in allen Packages                                     |
| `pnpm test`                                                 | Vitest-Unit-Tests (utils, validators, emails)                                |
| `pnpm build`                                                | Nuxt-Build + API-Check                                                       |
| `pnpm storybook` / `pnpm storybook:build`                   | Storybook dev (Port 6006) / statischer Build                                 |
| `pnpm e2e`                                                  | Playwright (startet api+web selbst; DB muss laufen; **leert die lokale DB**) |
| `pnpm db:up` / `db:migrate` / `db:seed` / `prisma:validate` | Datenbank                                                                    |

## Storybook

`pnpm storybook` → alle 54 UI-Komponenten, Shop-/Admin-Komponenten sowie Showcases
(Typografie-Skala, Farbpalette, Spacing, Radius, Animationen, Dark/Light-Preview).
Theme-Umschalter in der Toolbar.

## Tests

- **Unit (Vitest):** Preis-/Versandlogik (DE 6,99 € / frei ab 100 €, Ausland 15 € / frei ab 100 €), Statusmaschinen
  (Bestellung, Produktion, Reklamation, Versand, Review, Social Posts),
  Kalender-Overlap, Filament-Bestand, Magic-Link-Token (nur Hash), Review-Eligibility,
  Popular-Configs, Bitcoin-2-Bestätigungen, Rechnungsnummern, Upload-Validierung,
  RBAC, Consent, Farbmapping, Social-Scheduler-Idempotenz und Meta-Error-Mapping.
- **E2E (Playwright, 35 Specs):** kompletter Kauf-, Upload-/Angebots-, Support-Ticket-,
  Reklamations-, Filament/AMS-, Produktionskalender-, Versand-, Kundenbereich-,
  Wunschlisten-, Konfigurator-, Review-, Admin-, Produktions-, Social-Planner-, Consent-,
  i18n-, Theme- und Accessibility-Flow. Details: [docs/testing.md](docs/testing.md)

## GitHub-Repo einrichten (falls nicht geschehen)

```bash
git init -b main && git add -A && git commit -m "initial"
gh repo create 3d-print-shop --public --source . --push
# ohne gh: Repo im Web-UI anlegen, dann
git remote add origin https://github.com/<user>/3d-print-shop.git && git push -u origin main
```

## Hinweise

- **Fonts:** Momo Trust Sans ist lizenzpflichtig und nicht enthalten. WOFF2-Dateien nach
  `apps/web/public/fonts/` legen und die `@font-face`-Blöcke in
  `packages/config/tailwind/fonts.css` einkommentieren. Bis dahin greift der System-Fallback.
- Die **3D-Vorschau der Patronenboxen** lässt sich öffnen, schließen und von allen Seiten
  betrachten. In `apps/web/app/utils/boxProfile.ts` ist jedem Produkt-Slug ein Modell aus
  `apps/web/public/models/boxes/` mit seiner angezeigten Kapazität zugeordnet. Die Form
  des Gehäuses bestimmt auch das Layout der Beschriftung und der SVG-Zeichnung.
  Die Einsätze sind für den Browser vereinfachte Modelle aus den 3MF-Druckprojekten.
  Auch bei gleicher Kapazität können sich Öffnungen, Stege und Füße je nach Kaliber
  unterscheiden. Bei mehreren Kapazitäten zeigt die Vorschau den ersten Einsatz. Der dritte Wert
  `true` kennzeichnet Näherungen bei fehlender oder abweichender 3MF-Vorlage.
  Neue Produkte erhalten bis zur Zuordnung eine schematische Ansicht nach Kapazität
  und Kalibergruppe. Die Vorschau verändert keine Bestell- oder Versanddaten.
  Das Material `Printed` zeigt die gewählten Farben und die Beschriftung.
  Die Gehäuseböden bleiben auch ohne Einsatz unbeschriftet. Deckel und SVG
  verwenden dieselben Patronenkonturen aus `apps/web/app/utils/cartridges.ts`.
  Abweichende Kaliber-Slugs stehen dort in `aliases`. Für 6 mm BR dient die
  [6 mm BR Norma](https://bobp.cip-bobp.org/uploads/tdcc/tab-i/tabical-de-page12.pdf)
  als Vorlage. Die Geschossform ist beispielhaft und kann je nach Hersteller abweichen.
  „Einsatz herausziehen“ öffnet die Box und schiebt den dunklen Einsatz zur Seite.
  „Box zerlegen“ trennt zusätzlich Deckel, Verschlüsse und ggf. beide Einsätze.
  Der Patronenbutton setzt zuerst eine Patrone des angezeigten Kalibers ein,
  füllt beim zweiten Klick alle übrigen Fächer und leert beim dritten die Box.
  Bei zwei Einsätzen werden beide gefüllt. Die Patronen bewegen sich mit ihrem
  Einsatz und werden vor dem Schließen herausgenommen. Bei unbekanntem Kaliber
  entfällt die Schaltfläche.
  Der GLB-Knoten `Insert0` enthält in `extras.cartridgeSeat` den Mittelpunkt
  des ersten Hülsenbodens in lokalen Koordinaten. `boxCartridge.ts` bestimmt die
  weiteren Positionen aus den Fachwänden und `extras.pockets` je Einsatzmesh.
  Fehlen diese Daten, lässt sich eine einzelne Patrone einsetzen und herausnehmen.
  Je nach Fachabstand zeigt die Vorschau die Patronen mit bis zu 96 % der
  Größe aus der Kalibertabelle, damit sich die Hülsenränder nicht überlappen.
  „Zusammenbauen“ führt zur offenen Box zurück. „Box schließen“ ist jederzeit möglich.
  `apps/web/app/utils/boxMotion.ts` ergänzt die GLB-Animation `Open` anhand der
  Modellmaße. Die Knoten `Insert0`, `Insert1` liegen neben `Lid` und die Verschlüsse
  `Latch0`, `Latch1` unter `Lid`. Die jeweils zweiten Teile sind optional.
  Ohne WebGL oder bei Ladefehlern bleibt die interaktive SVG-Zeichnung sichtbar.
- **Zusätzliche 3D-Modelle** lassen sich im Admin unter „3D-Modell“ als GLB hochladen.
  Die API liefert sie aus `UPLOAD_DIR/models/` über `GET /api/models/:filename` aus.
  Die Namen der Meshes oder Materialien bestimmen die Farbzonen
  `zone_1_main`, `zone_2_accent`, `zone_3_detail` und `zone_4_text`.
- **Produktfotos:** 1–4 Fotos je Produkt im Admin (`/admin/products/<id>` → „Produktfotos“) —
  Ablage unter `UPLOAD_DIR/products/`, öffentlich über `GET /api/product-images/:filename`.
  Die [Fotogalerie](docs/product-photos.md) erscheint unter der Live-Vorschau.
- **Brevo (E-Mails, SMTP):** ohne `SMTP_HOST` werden Mails im Dev-Modus geloggt
  (Konsole + `EmailLog`-Tabelle, einsehbar via `GET /api/dev/emails`). 16 Templates in
  `packages/emails`; Absenderdomain bei Brevo verifizieren, dann `SMTP_HOST=smtp-relay.brevo.com`, `SMTP_USER` (Login) und `SMTP_PASS` (SMTP-Schlüssel) in `.env` setzen.
  Lokal/dev ohne Brevo: `SMTP_HOST=localhost`, `SMTP_PORT=1025` → Mailpit
  (lokal http://localhost:8025, dev https://dev.kaliberbox.de/mailpit/).
- **Stripe:** ohne Keys Mock-Modus (Success-Seite mit „Zahlung simulieren"). Live-Betrieb:
  Keys setzen + Webhook registrieren — [docs/payments.md](docs/payments.md).
- **Bitcoin:** eigene Wallet, bezahlt ab 2 Blockbestätigungen. MVP nutzt einen Mock-Provider;
  Anbindung einer echten Blockchain-API: [docs/payments.md](docs/payments.md).
- **Social Media Planner:** Posts für Facebook-Seite & Instagram-Business direkt aus dem
  Admin planen (`/admin/social`). Ohne Meta-Credentials läuft der Mock-Provider; echtes
  Publishing über die offiziellen Graph APIs per `SOCIAL_PUBLISHING_PROVIDER=meta` +
  `META_*`-Env-Vars — [docs/social-media-planner.md](docs/social-media-planner.md).
- **DSGVO/Consent:** Tracking lädt ausschließlich nach Opt-in —
  [docs/privacy-consent.md](docs/privacy-consent.md).
- **SEO:** `NUXT_PUBLIC_SITE_URL` auf die Produktions-Domain setzen — steuert Canonical,
  hreflang, `og:url` und die Sitemap. `robots.txt` + `sitemap.xml` werden von Nitro-Routen
  generiert (`apps/web/server/routes/`), Seiten-Metadaten über `useSeo()`
  (`apps/web/app/composables/useSeo.ts`), OG-Default-Bild: `apps/web/public/og-default.png`.
  Produktseiten nutzen `seoTitle`/`seoDescription` aus den Produkt-Übersetzungen (Admin-UI).
- **Deployment (Hostinger VPS):** [docs/deployment-hostinger.md](docs/deployment-hostinger.md).

## Dokumentation

[architecture](docs/architecture.md) · [design-system](docs/design-system.md) ·
[database](docs/database.md) · [api](docs/api.md) · [product-photos](docs/product-photos.md) · [testing](docs/testing.md) ·
[payments](docs/payments.md) · [production-workflow](docs/production-workflow.md) ·
[filament-ams](docs/filament-ams.md) ·
[shipping](docs/shipping.md) · [complaints](docs/complaints.md) ·
[customer-portal](docs/customer-portal.md) · [reviews](docs/reviews.md) ·
[support](docs/support.md) · [privacy-consent](docs/privacy-consent.md) ·
[social-media-planner](docs/social-media-planner.md) ·
[deployment-hostinger](docs/deployment-hostinger.md)
