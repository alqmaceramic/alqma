# Cerámica Premium — Sitio web

Sitio web premium para empresa de cerámica/azulejos, con estética estilo Apple
(minimalista, espacioso, elegante) y carácter mediterráneo (tonos beige, marfil,
piedra, carbón y acentos terracota). Construido con **Next.js 14**, **Tailwind CSS**
y **Framer Motion**. Totalmente responsive y en español.

## 🚀 Puesta en marcha

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Para producción:

```bash
npm run build
npm run start
```

## 🧱 Estructura del proyecto

```
ceramica-premium/
├── app/
│   ├── layout.tsx          # Layout raíz, fuente Inter, metadatos SEO
│   ├── page.tsx            # Página principal (compone todas las secciones)
│   └── globals.css         # Estilos base, utilidades y clases de botón
├── components/
│   ├── Header.tsx          # Cabecera fija translúcida + menú móvil
│   ├── Hero.tsx            # Sección hero a pantalla completa
│   ├── BrandPartners.tsx   # Sección "Marcas con las que trabajamos"
│   ├── BrandCard.tsx       # Tarjeta de marca reutilizable
│   ├── Categories.tsx      # Sección de categorías de producto
│   ├── CategoryCard.tsx    # Tarjeta de categoría reutilizable
│   ├── CollectionShowcase.tsx  # Escaparate de colecciones (product grid)
│   ├── About.tsx           # Sección "Nosotros"
│   ├── WhyChooseUs.tsx     # Sección "Por qué elegirnos"
│   ├── Contact.tsx         # Sección de contacto + formulario
│   ├── Footer.tsx          # Pie de página
│   └── Reveal.tsx          # Envoltorio de animación al hacer scroll
├── lib/
│   └── content.ts          # ⭐ TODO el contenido editable (textos, marcas, imágenes)
└── public/images/          # Tus imágenes reales (ver README dentro)
```

## ✏️ Cómo personalizar

Casi todo se edita desde **`lib/content.ts`**:

- **Marcas** (`brands`): nombre, tagline y descripción de New Tile, Geo Tile y Cifire Cerámica.
- **Categorías** (`categories`): título, descripción e imagen.
- **Colecciones** (`collections`): nombre, acabado e imagen.
- **Ventajas** (`whyChooseUs`).
- **Datos de empresa** (`company`): nombre, email, teléfono, dirección.

### Reemplazar imágenes
Busca los comentarios `// TODO:` en el código. Las imágenes son por ahora
marcadores de Unsplash; sustitúyelas por las tuyas en `public/images/` y actualiza
las rutas en `lib/content.ts` (y la imagen de fondo en `components/Hero.tsx`).

### Logos de marca
En `BrandCard.tsx` el logo es un monograma tipográfico. Sustitúyelo por
`<img src={brand.logo} />` y rellena el campo `logo` de cada marca en `content.ts`.

### Colores de marca
Edita la paleta en `tailwind.config.ts` (`ivory`, `sand`, `stone`, `clay`,
`terracotta`, `charcoal`, `graphite`).

### Formulario de contacto
En `Contact.tsx`, el envío está simulado. Conéctalo a una API Route de Next.js
o a un servicio como Resend / Formspree (busca el `// TODO:` en `handleSubmit`).

## 🎨 Características

- Diseño minimalista estilo Apple con mucho espacio en blanco.
- Animaciones suaves al hacer scroll (Framer Motion), respetando `prefers-reduced-motion`.
- Navegación con scroll suave por anclas.
- Cabecera con efecto "frosted glass" al desplazarse.
- Totalmente responsive (móvil, tablet, escritorio).
- Estructura de componentes limpia y reutilizable.
```
```
