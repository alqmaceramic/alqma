# Flujo de catálogo basado en carpetas

> **La fuente de verdad son las carpetas.** No edites archivos de datos a mano.
> Cambia las carpetas/imágenes y regenera el catálogo.

## Estructura

Cada **pestaña** tiene su propia carpeta. El **nombre de la carpeta = el nombre
que se muestra en la web** (renómbrala y cambia en el sitio).

```
public/catalog/
├── active-products/         ← Pestaña "Galería" (catálogo de productos)
│   └── Marca/
│       └── Producto/
│           └── Tamaño/
│               ├── imagen.webp
│               └── imagen-detalle.webp        (opcional)
├── inactive-products/       ← oculto (misma estructura)
├── room-photos/             ← Pestaña "Ambientes" (NO es catálogo)
│   └── Nombre del Ambiente/
│       ├── room-1.webp
│       ├── room-2.webp
│       └── used-tiles.json   (opcional)
├── brands/                  ← Pestaña "Marcas"
│   └── Nombre de la Marca/
│       ├── visual.webp       (imagen de la tarjeta)
│       └── info.json         (opcional: categoría, descripción, url, estado)
└── categories/              ← Pestaña "Categorías"
    └── Nombre de la Categoría/
        ├── cover.webp        (imagen de la tarjeta; .svg también vale)
        └── info.json         (opcional: descripción)
```

Ejemplo:

```
public/catalog/active-products/New Tiles/Calacatta Brillo Rect/60x120/calacatta-brillo-rect-60x120.webp
public/catalog/active-products/New Tiles/Concrete Grey Rect/60x120/concrete-grey-rect-60x120.webp
public/catalog/active-products/New Tiles/Concrete Grey Rect/100x100/concrete-grey-rect-100x100.webp
```

## De carpeta a web (reglas)

| Carpeta | Se convierte en |
|---|---|
| Carpeta de marca (`New Tiles`) | **Marca** |
| Carpeta de producto (`Calacatta Brillo Rect`) | **Nombre de producto** |
| Carpeta de tamaño (`60x120`) | **Tamaño** (se normaliza: `60*120` y `60X120` → `60x120`) |
| Imagen dentro del tamaño | **Variante de producto del catálogo** |
| Primera palabra del producto (`Calacatta`) | **Colección** |
| Colección | **Acabado** (inferido, ver abajo) |

**Acabado inferido:** Calacatta/Marmi/Nino = `Mármol`, Concrete = `Cemento`,
Carcassone/Coliseum/Etna = `Piedra`, Dinamarca/Noruega = `Madera`,
Kuta = `Color / Exterior`, cualquier otra = `General`.

## Cómo… (tareas habituales)

- **Añadir una marca:** crea `public/catalog/active-products/Nombre de la Marca/`.
- **Añadir un producto:** crea `…/Nombre de la Marca/Nombre del Producto/`.
- **Añadir un tamaño:** crea `…/Nombre del Producto/60x120/`.
- **Añadir imágenes de azulejo:** pon los `.webp` dentro de la carpeta de tamaño.
- **Renombrar una marca:** renombra la carpeta de marca (la web se actualiza sola).
- **Renombrar un producto:** renombra la carpeta de producto.
- **Cambiar el tamaño:** renombra la carpeta de tamaño.
- **Ocultar un producto:** mueve su carpeta a `inactive-products/`.
- **Añadir fotos de ambiente:** crea `public/catalog/room-photos/Nombre del Ambiente/` y pon imágenes dentro.
- **Conectar azulejos usados en un ambiente:** crea `used-tiles.json` dentro de la carpeta del ambiente.
- **Añadir / renombrar una marca:** crea o renombra `public/catalog/brands/Nombre de la Marca/`. Pon una imagen dentro (la tarjeta la usa) y, opcional, `info.json`.
- **Añadir / renombrar una categoría:** crea o renombra `public/catalog/categories/Nombre de la Categoría/`. Pon una imagen y, opcional, `info.json`.

### info.json de una marca (`public/catalog/brands/{Marca}/info.json`)

```json
{
  "category": { "es": "Cerámica · Porcelánico", "en": "Ceramics · Porcelain", "ar": "سيراميك · بورسلان" },
  "description": { "es": "Pavimentos y porcelánico…", "en": "Flooring and porcelain…", "ar": "أرضيات وبورسلان…" },
  "url": "/marcas/new-tiles",
  "status": "active",
  "order": 1
}
```

- `category` / `description` admiten **texto simple** (`"..."`) o **traducido** (`{es,en,ar}`).
- `url` (opcional): a dónde lleva el botón "Ver productos" (p. ej. una página de catálogo). Si se omite y la marca tiene productos en carpetas, el botón **filtra la galería** por esa marca.
- `status`: `"active"` o `"pending"` (muestra la etiqueta "Web pendiente" y enlaza a contacto).
- `order`: orden en la lista (menor = antes).

### info.json de una categoría (`public/catalog/categories/{Categoría}/info.json`)

```json
{ "description": { "es": "Suelos resistentes…", "en": "Durable floors…", "ar": "أرضيات متينة…" }, "order": 1 }
```

Después de **cualquier** cambio en las carpetas:

```bash
npm run generate:catalog
```

(También se ejecuta automáticamente antes de `npm run dev` y `npm run build`.)

## used-tiles.json (ambientes)

```json
{
  "title": "Baño moderno con Calacatta",
  "description": "Ambiente de baño con porcelánico efecto mármol.",
  "usedTiles": [
    { "brand": "New Tiles", "product": "Calacatta Brillo Rect", "size": "60x120" }
  ]
}
```

- `brand` + `product` + `size` deben coincidir con las carpetas del catálogo para
  que el azulejo **enlace** al producto. Si coincide, en la web aparece:
  *“Calacatta Brillo Rect 60x120 — New Tiles”* y al hacer clic salta a ese producto.
- Si un ambiente **no** tiene `used-tiles.json`, igualmente se muestran sus fotos y
  aparece el texto *“Productos utilizados no especificados”* (la web no falla).

## Qué genera el script

`npm run generate:catalog` escanea las carpetas y escribe **`src/generated/catalog.ts`**:

```ts
export const catalogProducts = [ /* … */ ];
export const roomPhotos = [ /* … */ ];
```

La web lee estos datos a través de `data/catalog.ts` (tipos + filtros + búsqueda).

## Imágenes con nombres de carpeta que llevan espacios

Las rutas se sirven tal cual (con espacios) y la web las codifica al mostrarlas.
No necesitas evitar espacios en los nombres de carpeta.
