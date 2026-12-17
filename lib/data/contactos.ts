import { supabase } from "@/lib/supabaseClient";
import type { Contacto } from "@/lib/types";

export type DatosContacto = Omit<Contacto, "id">;

export async function listarContactos() {
  const { data, error } = await supabase.from("contactos").select("*").order("nombre");
  return { data: (data as Contacto[] | null) ?? [], error };
}

export async function crearContacto(datos: DatosContacto) {
  return supabase.from("contactos").insert(datos);
}

export async function actualizarContacto(id: string, datos: DatosContacto) {
  return supabase.from("contactos").update(datos).eq("id", id);
}

export async function eliminarContacto(id: string) {
  return supabase.from("contactos").delete().eq("id", id);
}
