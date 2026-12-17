import { supabase } from "@/lib/supabaseClient";
import type { Recordatorio } from "@/lib/types";

export type DatosRecordatorio = Omit<Recordatorio, "id" | "completado">;

export async function listarRecordatorios() {
  const { data, error } = await supabase
    .from("recordatorios")
    .select("*")
    .order("fecha", { ascending: true })
    .order("hora", { ascending: true, nullsFirst: true });
  return { data: (data as Recordatorio[] | null) ?? [], error };
}

export async function crearRecordatorio(datos: DatosRecordatorio) {
  return supabase.from("recordatorios").insert(datos);
}

export async function actualizarRecordatorio(id: string, datos: DatosRecordatorio) {
  return supabase.from("recordatorios").update(datos).eq("id", id);
}

export async function marcarRecordatorio(id: string, completado: boolean) {
  return supabase.from("recordatorios").update({ completado }).eq("id", id);
}

export async function eliminarRecordatorio(id: string) {
  return supabase.from("recordatorios").delete().eq("id", id);
}
