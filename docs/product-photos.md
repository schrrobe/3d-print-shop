# Produktfotos

Produkte zeigen im Shop echte **Produktfotos** (1–4 pro Produkt). Fotos liegen als
`ProductAsset` mit `type = image` (kein Schema-Zusatz nötig) und werden nach `sortOrder`
sortiert ausgeliefert. Das erste Foto ist das Coverbild (Listing, SEO, Warenkorb).

## Speicherung & Auslieferung

- Upload landet in `UPLOAD_DIR/products/` (Dateiname `<timestamp>_<token>_<name>`).
- Öffentlich ausgeliefert über `GET /api/product-images/:filename` (Produktfotos sind
  öffentlich — analog zu GLB-Modellen unter `/api/models/:filename`; **nicht** statisch
  gemountet, sondern per Endpoint mit Endungs- und Path-Traversal-Guard).
- Validierung: nur `.jpg/.jpeg/.png/.webp`, MIME-Typ **und** Magic-Byte-Prüfung
  (`validateUploadedImages`), max. 10 MB pro Datei, max. 4 Dateien pro Request.
- Asset-URL in der DB: `/api/product-images/<filename>`.

## Admin

`/admin/products/:id` → Karte **„Produktfotos"** (Berechtigung `assets:write`):

- `POST /api/admin/products/:id/images` (multipart `files`, 1–4) — hängt Fotos an; der
  Server lehnt ab, sobald insgesamt mehr als 4 Fotos entstünden (`400`). Client kappt die
  Auswahl zusätzlich auf die noch freien Plätze.
- `DELETE /api/admin/products/:id/assets/:assetId` — entfernt ein Foto und löscht die Datei.

## Storefront

- Auf der **Detailseite** (`/products/:slug`) zeigt die Vorschau der Patronenbox die
  gewählten Farben und den Namen. Beim Laden und ohne WebGL übernimmt die SVG-Zeichnung.
- Die **Fotogalerie** folgt unter der Vorschau, sofern Fotos vorhanden sind.
  Ab zwei Fotos erscheinen zusätzlich Vorschaubilder. Ein separat hochgeladenes
  GLB-Modell erscheint unter der Galerie.
- In der **Produktliste** (`/products`) zeigt `ShopProductRow` die kompakte SVG-Zeichnung.

## Komponente

`PsProductGallery` (`@print-shop/ui`): `images: { url; alt? }[]`, `placeholderLabel?`. Rein
präsentational, tastaturbedienbar (Thumbnails sind Buttons mit `aria-current`). Storybook:
`Shop/ProductGallery`.
