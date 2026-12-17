export interface Viaje {
  id: string;
  nombre: string;
  fecha_inicio: string;
  fecha_fin: string;
  notas: string | null;
}

export interface Categoria {
  id: string;
  nombre: string;
  color: string | null;
}

export interface Evento {
  id: string;
  dia_id: string;
  titulo: string;
  ubicacion: string | null;
  hora_inicio: string | null;
  hora_fin: string | null;
  categoria_id: string | null;
  categorias: Categoria | null;
  notas: string | null;
}

export interface Dia {
  id: string;
  viaje_id: string;
  fecha: string;
  titulo: string | null;
  notas: string | null;
  eventos: Evento[];
}

export interface Viajero {
  id: string;
  nombre: string;
  email: string | null;
  telefono: string | null;
  fecha_nacimiento: string | null;
  documento_tipo: string | null;
  documento_numero: string | null;
  contacto_emergencia: string | null;
  notas: string | null;
}

export interface Gasto {
  id: string;
  viaje_id: string;
  descripcion: string;
  monto: number;
  moneda: string;
  fecha: string;
  categoria_id: string | null;
  pagado_por: string | null;
}

export interface ChecklistItem {
  id: string;
  viaje_id: string;
  descripcion: string;
  completado: boolean;
}

// ---------- Día a día ----------

export type EstadoLugar = "quiero_ir" | "fui" | "favorito";

export interface Lugar {
  id: string;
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
  creado_en: string;
}

export interface Nota {
  id: string;
  titulo: string;
  contenido: string | null;
  etiquetas: string[];
  fijada: boolean;
  viaje_id: string | null;
  lugar_id: string | null;
  creado_en: string;
  actualizado_en: string;
}

export interface Contacto {
  id: string;
  nombre: string;
  relacion: string | null;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  cumpleanos: string | null;
  notas: string | null;
}

export interface ListaItem {
  id: string;
  lista_id: string;
  descripcion: string;
  completado: boolean;
}

export interface Lista {
  id: string;
  nombre: string;
  viaje_id: string | null;
  creado_en: string;
  lista_items: ListaItem[];
}

export interface Recordatorio {
  id: string;
  titulo: string;
  fecha: string;
  hora: string | null;
  notas: string | null;
  completado: boolean;
  viaje_id: string | null;
}
