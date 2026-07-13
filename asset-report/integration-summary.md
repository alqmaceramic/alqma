# Resumen de integración de imágenes reales

**Fecha:** 2026-06-14
**Modo de recopilación:** DESCARGA (derechos confirmados por el cliente)
**Resultado:** 54 imágenes descargadas → 46 optimizadas a WebP → **21 integradas** en la web (tras curación de calidad). El resto de tarjetas usa placeholders locales.

> Los informes `brand-assets-report.md` y `skipped-images.md` se regeneran en cada
> ejecución del scraper. Este archivo documenta la **curación e integración** final.

## Imágenes integradas por marca

| Marca | Descargadas | Integradas | Notas de curación |
|-------|------------:|-----------:|-------------------|
| New Tiles | 15 | **5** | Ambientes/room-scenes de gran calidad (terraza, piscina, interiores). |
| GeoTiles | 8 | **3** | Texturas porcelánico/mármol limpias. 2 productos quedan con placeholder. |
| Ecoceramic | 11 | **5** | Excelentes ambientes (baño, mediterráneo, exterior). |
| KTL Cerámica | 4 | **0** | ⚠️ Descargas eran **logo + láminas de catálogo con texto** (recortan mal en 4:5). Demotadas a placeholder. **Acción:** sustituir por fotos de producto individuales desde fichas/área de prensa de KTL. |
| Coycama | 6 | **4** | Ambientes de baño y mobiliario muy buenos. |
| Schmidt | 2 | **0** | ⚠️ Las 2 descargas no eran imágenes válidas/optimizables (logo/SVG). Mantiene placeholders. **Acción:** la web de Schmidt carga el contenido dinámicamente; descargar manualmente cocinas desde su galería. |
| Gaboli Luigi | 8 | **4** | Grifería sobre fondo blanco (alguna con pequeño infográfico). Correctas. |

**Total integradas: 21 imágenes reales · 11 tarjetas con placeholder.**

## Cómo se conectan las imágenes
- Mapeo `id de producto → imagen real` en **`data/real-images.json`**.
- `data/products.ts` usa la imagen real si existe en ese mapa; si no, el placeholder.
- Para **curar manualmente**: edita `data/real-images.json` (añade/quita rutas) o
  reemplaza el `.webp` en `/public/brands/{slug}/` conservando el nombre.

## Recomendaciones de calidad
- **KTL y Schmidt** necesitan fotos de producto individuales (las disponibles en
  portada eran banners/catálogo). Descárgalas de sus fichas de producto.
- Hay más imágenes válidas descargadas (p. ej. New Tiles 15, Ecoceramic 11) que las
  integradas: puedes ampliar `data/products.ts` y `real-images.json` para mostrar más.
- Variantes generadas por imagen: `thumbnail` (400) · `card` (800) · `large` (1600) · `hero` (2400).
