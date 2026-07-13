# Imágenes del sitio

Coloca aquí tus imágenes reales y actualiza las rutas en `lib/content.ts`.

Estructura sugerida:

```
public/images/
├── hero/            # imagen de cabecera a pantalla completa (≥ 2400px ancho)
├── marcas/          # logos: new-tile.svg, geo-tile.svg, cifire.svg
├── categorias/      # 1 imagen por categoría (formato 4:5 recomendado)
└── colecciones/     # 1 imagen por colección (formato 3:4 recomendado)
```

Mientras tanto, el sitio usa imágenes de Unsplash como marcador de posición
(configuradas en `next.config.mjs`). Para usar imágenes locales, cambia las URLs
`https://images.unsplash.com/...` por rutas como `/images/colecciones/piedra-natural.jpg`.

Consejo: optimiza las imágenes (WebP/AVIF) y, si lo prefieres, usa el componente
`next/image` en lugar de `<img>` para servirlas optimizadas automáticamente.
