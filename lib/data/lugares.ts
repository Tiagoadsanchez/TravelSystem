import { supabase } from "@/lib/supabaseClient";
import type { EstadoLugar, Lugar } from "@/lib/types";

export interface DatosLugar {
  nombre: string;
  tipo: string;
  direccion: string | null;
  ciudad: string | null;
  link: string | null;
  telefono: string | null;
  estado: EstadoLugar;
  puntaje: number | null;
  notas: string | null;
  viaje_id: string | null;
}

export const TIPOS_LUGAR: { valor: string; etiqueta: string }[] = [
  { valor: "restaurante", etiqueta: "Restaurante" },
  { valor: "bar", etiqueta: "Bar" },
  { valor: "cafe", etiqueta: "Café" },
  { valor: "alojamiento", etiqueta: "Alojamiento" },
  { valor: "paseo", etiqueta: "Paseo / atracción" },
  { valor: "comercio", etiqueta: "Comercio" },
  { valor: "salud", etiqueta: "Salud" },
  { valor: "servicio", etiqueta: "Servicio" },
  { valor: "otro", etiqueta: "Otro" },
];

export const ESTADOS_LUGAR: { valor: EstadoLugar; etiqueta: string }[] = [
  { valor: "quiero_ir", etiqueta: "Quiero ir" },
  { valor: "fui", etiqueta: "Fui" },
  { valor: "favorito", etiqueta: "Favorito" },
];

export function etiquetaTipo(tipo: string): string {
  return TIPOS_LUGAR.find((t) => t.valor === tipo)?.etiqueta ?? tipo;
}

export function etiquetaEstado(estado: EstadoLugar): string {
  return ESTADOS_LUGAR.find((e) => e.valor === estado)?.etiqueta ?? estado;
}

export async function listarLugares() {
  const { data, error } = await supabase.from("lugares").select("*").order("nombre");
  return { data: (data as Lugar[] | null) ?? [], error };
}

export async function crearLugar(datos: DatosLugar) {
  return supabase.from("lugares").insert(datos);
}

export async function actualizarLugar(id: string, datos: DatosLugar) {
  return supabase.from("lugares").update(datos).eq("id", id);
}

export async function eliminarLugar(id: string) {
  return supabase.from("lugares").delete().eq("id", id);
}
