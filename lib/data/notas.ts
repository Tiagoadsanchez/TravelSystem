import { supabase } from "@/lib/supabaseClient";
import type { Nota } from "@/lib/types";

export interface DatosNota {
  titulo: string;
  contenido: string | null;
  etiquetas: string[];
  fijada: boolean;
  viaje_id: string | null;
  lugar_id: string | null;
}

export async function listarNotas() {
  const { data, error } = await supabase
    .from("notas")
    .select("*")
    .order("fijada", { ascending: false })
    .order("actualizado_en", { ascending: false });
  return { data: (data as Nota[] | null) ?? [], error };
}

export async function crearNota(datos: DatosNota) {
  return supabase.from("notas").insert(datos);
}

export async function actualizarNota(id: string, datos: Partial<DatosNota>) {
  return supabase
    .from("notas")
    .update({ ...datos, actualizado_en: new Date().toISOString() })
    .eq("id", id);
}

export async function eliminarNota(id: string) {
  return supabase.from("notas").delete().eq("id", id);
}
