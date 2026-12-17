// Lo que el frontend le manda a la API
export interface PedidoItinerario {
  destino: string;
  fecha_inicio: string; // "YYYY-MM-DD"
  fecha_fin: string;
  preferencias: string; // "me gusta comer y caminar, ritmo tranquilo"
  categorias: string[]; // nombres de tus categorías, para que la IA elija una
}

// Lo que la API devuelve
export interface ActividadIA {
  titulo: string;
  ubicacion: string | null;
  hora_inicio: string | null; // "HH:MM"
  hora_fin: string | null;
  categoria: string | null; // nombre de la categoría (después lo pasamos a id)
}

export interface DiaIA {
  fecha: string;
  titulo: string | null;
  actividades: ActividadIA[];
}

export interface ItinerarioIA {
  dias: DiaIA[];
}