import { NextResponse } from "next/server";

/**
 * El panel /admin escribe en el sistema de archivos: solo tiene sentido en local
 * (`npm run dev`). En producción devolvemos 403 para que no sea accesible en el
 * sitio desplegado.
 */
export function denyIfProd(): NextResponse | null {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "El panel de administración solo está disponible en local." },
      { status: 403 },
    );
  }
  return null;
}
