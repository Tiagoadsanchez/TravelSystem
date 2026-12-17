import { supabase } from "@/lib/supabaseClient";
import type { Lista } from "@/lib/types";

export interface DatosLista {
  nombre: string;
  viaje_id: string | null;
}

export async function listarListas() {
  const { data, error } = await supabase
    .from("listas")
    .select("*, lista_items(*)")
    .order("creado_en", { ascending: true })
    .order("creado_en", { referencedTable: "lista_items", ascending: true });
  return { data: (data as Lista[] | null) ?? [], error };
}

export async function crearLista(datos: DatosLista) {
  return supabase.from("listas").insert(datos);
}

export async function actualizarLista(id: string, datos: DatosLista) {
  return supabase.from("listas").update(datos).eq("id", id);
}

export async function eliminarLista(id: string) {
  return supabase.from("listas").delete().eq("id", id);
}

export async function agregarItemLista(listaId: string, descripcion: string) {
  return supabase.from("lista_items").insert({ lista_id: listaId, descripcion });
}

export async function marcarItemLista(itemId: string, completado: boolean) {
  return supabase.from("lista_items").update({ completado }).eq("id", itemId);
}

export async function eliminarItemLista(itemId: string) {
  return supabase.from("lista_items").delete().eq("id", itemId);
}

export async function limpiarCompletados(listaId: string) {
  return supabase.from("lista_items").delete().eq("lista_id", listaId).eq("completado", true);
}
