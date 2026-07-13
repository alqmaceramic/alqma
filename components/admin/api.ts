"use client";

import type { AdminState, Localized, VisualizerRooms } from "@/lib/admin/store";

/** Cliente del panel /admin. Llama a las rutas /api/admin/*. */

async function jsonPost(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.output || `Error ${res.status}`);
  return data as { ok?: boolean; output?: string; url?: string };
}

export async function getState(): Promise<AdminState> {
  const res = await fetch("/api/admin/state", { cache: "no-store" });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data as AdminState;
}

export function saveRoom(body: {
  folder: string;
  title: Localized;
  description: Localized;
  categories: string[];
  imageSettings?: Record<string, { x: number; y: number; zoom: number }>;
  usedTiles: { brand: string; product: string; size: string }[];
}) {
  return jsonPost("/api/admin/room-tiles", body);
}

/** Crear o eliminar un ambiente. */
export function roomAction(body: { action: "create" | "delete"; name?: string; folder?: string }) {
  return jsonPost("/api/admin/room", body);
}

/** Guarda el tour 3D (Panoee) de un ambiente. Código vacío = quitar el tour. */
export function setRoomTour(body: { folder: string; enabled: boolean; embed: string }) {
  return jsonPost("/api/admin/room-tour", body);
}

/** Guarda qué presets de estancia ofrece el visualizador de ambientes. */
export function setVisualizerRooms(rooms: VisualizerRooms) {
  return jsonPost("/api/admin/visualizer", { rooms });
}

/** CRUD de plantillas fotográficas del visualizador. */
export function templateAction(body: {
  action: "create" | "save" | "delete";
  name?: string;
  folder?: string;
  data?: Record<string, unknown>;
}) {
  return jsonPost("/api/admin/template", body);
}

export function saveInfo(
  container: "categories" | "brands" | "types",
  folder: string,
  data: Record<string, unknown>,
) {
  return jsonPost("/api/admin/info", { container, folder, data });
}

export function deleteImage(url: string) {
  return jsonPost("/api/admin/delete-image", { url });
}

export function publish(mode: "regenerate" | "publish", message?: string) {
  return jsonPost("/api/admin/publish", { mode, message });
}

/** Editar un producto existente: rename / move / resize / delete / deleteVariant. */
export function productAction(body: Record<string, string>) {
  return jsonPost("/api/admin/product", body);
}

/** Crear/renombrar/eliminar categorías y marcas. */
export function sectionAction(body: Record<string, string>) {
  return jsonPost("/api/admin/section", body);
}

/** Gestión de filtros (tipos del catálogo, acabados…). */
export function filterAction(body: Record<string, unknown>) {
  return jsonPost("/api/admin/filters", body);
}

/** Guarda datos PRIVADOS de stock de un modelo (referencia + por proveedor). */
export function setStock(body: {
  type: string;
  name: string;
  size: string;
  reference?: string;
  suppliers?: Record<string, { quantity?: number | string | null; price?: string; code?: string }>;
}) {
  return jsonPost("/api/admin/stock", body);
}

/** Gestiona la lista PRIVADA de proveedores. */
export function supplierAction(body: { action: "upsert" | "delete"; id?: string; name?: string }) {
  return jsonPost("/api/admin/suppliers", body);
}

/** Cambia el tema de color (estacional) de todo el sitio. */
export function setTheme(id: string) {
  return jsonPost("/api/admin/theme", { id });
}

/** Lee el contenido trilingüe de la one-page de Alqma. */
export async function getAlqmaContent(): Promise<Record<string, unknown>> {
  const res = await fetch("/api/admin/alqma", { cache: "no-store" });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data as Record<string, unknown>;
}

/** Guarda el contenido trilingüe de la one-page de Alqma. */
export function setAlqmaContent(content: unknown) {
  return jsonPost("/api/admin/alqma", { content });
}

/** Sube una imagen. Destino por `relDir` o por `type`(+name+size). */
export async function uploadImage(opts: {
  file: File;
  relDir?: string;
  type?: string;
  name?: string;
  size?: string;
}): Promise<{ url: string }> {
  const fd = new FormData();
  fd.append("file", opts.file);
  if (opts.relDir) fd.append("relDir", opts.relDir);
  if (opts.type) fd.append("type", opts.type);
  if (opts.name) fd.append("name", opts.name);
  if (opts.size) fd.append("size", opts.size);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data as { url: string };
}
