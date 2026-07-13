/** @type {import('next').NextConfig} */

// Política de seguridad de contenido (CSP). Permite SOLO lo que usa el sitio:
//  - 'self' para su propio código, estilos y datos
//  - 'unsafe-inline' en estilos: Framer Motion aplica estilos en línea
//  - 'unsafe-inline'/'unsafe-eval' en scripts: lo requiere el runtime de Next
//  - img https:/data:/blob: → fotos locales, remotas (Unsplash) y OG
//  - frame google.com/maps.google.com → el mapa embebido de Contacto
//  - frame *.panoee.net/*.panoee.com → tours 3D/360º embebidos
//  - ws:/wss: → recarga en caliente en desarrollo (inofensivo en producción)
const isDev = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "connect-src 'self' https: ws: wss:",
  "frame-src 'self' https://www.google.com https://maps.google.com https://*.panoee.net https://*.panoee.com https://*.panoee.io",
  // Solo en producción: en desarrollo rompe el acceso por IP local
  // (http://192.168.x.x) al forzar https en CSS/JS sin que haya TLS.
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

// Cabeceras de seguridad aplicadas a todas las rutas (las envía Vercel).
const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  { key: "Content-Security-Policy", value: csp },
];

const nextConfig = {
  reactStrictMode: true,
  images: {
    // Permite imágenes remotas de placeholder. Sustituye/añade aquí tu CDN real de imágenes.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
