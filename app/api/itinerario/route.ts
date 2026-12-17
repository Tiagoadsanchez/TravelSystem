import { NextResponse } from "next/server";
import type { PedidoItinerario, ItinerarioIA } from "@/lib/itinerario";

export async function POST(request: Request) {
  const body = (await request.json()) as PedidoItinerario;

  // TODO (tuyo): si falta destino, fecha_inicio o fecha_fin,
  // devolvé un error 400 con un mensaje claro.

  const itinerario: ItinerarioIA = {
    dias: [
      {
        fecha: body.fecha_inicio,
        titulo: `Llegada a ${body.destino}`,
        actividades: [
          {
            titulo: "Check-in en el hotel",
            ubicacion: null,
            hora_inicio: "15:00",
            hora_fin: "16:00",
            categoria: null,
          },
          {
            titulo: "Cena en el centro",
            ubicacion: `Centro de ${body.destino}`,
            hora_inicio: "20:30",
            hora_fin: null,
            categoria: body.categorias[0] ?? null,
          },
        ],
      },
    ],
  };

  return NextResponse.json(itinerario);
}