import { NextResponse } from "next/server";
import type { PedidoItinerario, ItinerarioIA } from "@/lib/itinerario";

// Devuelve un error 400 (pedido inválido) con un mensaje claro.
function errorPedido(mensaje: string) {
  return NextResponse.json({ error: mensaje }, { status: 400 });
}

// "YYYY-MM-DD" con números válidos (ej: rechaza "2026-13-40").
function esFechaValida(texto: unknown): texto is string {
  if (typeof texto !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const fecha = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === texto;
}

export async function POST(request: Request) {
  // Si el body no es JSON, request.json() tira error: lo atajamos.
  let body: Partial<PedidoItinerario>;
  try {
    body = await request.json();
  } catch {
    return errorPedido("El pedido tiene que ser un JSON válido.");
  }

  const destino = typeof body.destino === "string" ? body.destino.trim() : "";
  if (!destino) return errorPedido("Falta el destino del viaje.");
  if (!body.fecha_inicio) return errorPedido("Falta la fecha de inicio.");
  if (!body.fecha_fin) return errorPedido("Falta la fecha de fin.");
  if (!esFechaValida(body.fecha_inicio) || !esFechaValida(body.fecha_fin)) {
    return errorPedido("Las fechas tienen que tener el formato AAAA-MM-DD.");
  }
  // Las fechas "YYYY-MM-DD" se pueden comparar como texto.
  if (body.fecha_fin < body.fecha_inicio) {
    return errorPedido("La fecha de fin no puede ser anterior a la de inicio.");
  }

  const categorias = Array.isArray(body.categorias) ? body.categorias : [];

  const itinerario: ItinerarioIA = {
    dias: [
      {
        fecha: body.fecha_inicio,
        titulo: `Llegada a ${destino}`,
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
            ubicacion: `Centro de ${destino}`,
            hora_inicio: "20:30",
            hora_fin: null,
            categoria: categorias[0] ?? null,
          },
        ],
      },
    ],
  };

  return NextResponse.json(itinerario);
}
