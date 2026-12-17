"use client";

import { useState } from "react";
import FormModal from "@/components/FormModal";
import { fechaCorta, fechaLarga } from "@/lib/dates";
import { pedirItinerario, type ItinerarioIA } from "@/lib/itinerario";
import type { Categoria, Viaje } from "@/lib/types";

interface GenerarItinerarioModalProps {
  viaje: Viaje;
  categorias: Categoria[];
  onAgregar: (itinerario: ItinerarioIA) => Promise<string | null>;
  onClose: () => void;
}

// Dos pasos: 1) pedís el itinerario con tus preferencias, 2) lo revisás y lo agregás al viaje.
export default function GenerarItinerarioModal({
  viaje,
  categorias,
  onAgregar,
  onClose,
}: GenerarItinerarioModalProps) {
  const [destino, setDestino] = useState(viaje.nombre);
  const [preferencias, setPreferencias] = useState("");
  const [itinerario, setItinerario] = useState<ItinerarioIA | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = preferencias.trim() !== "" || destino !== viaje.nombre || itinerario !== null;
  const totalActividades = itinerario?.dias.reduce((n, d) => n + d.actividades.length, 0) ?? 0;

  async function generar() {
    if (!destino.trim()) {
      setError("Escribí a dónde vas.");
      return;
    }
    setCargando(true);
    setError(null);
    const res = await pedirItinerario({
      destino: destino.trim(),
      fecha_inicio: viaje.fecha_inicio,
      fecha_fin: viaje.fecha_fin,
      preferencias: preferencias.trim(),
      categorias: categorias.map((c) => c.nombre),
    });
    setCargando(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setItinerario(res.data);
  }

  async function agregar() {
    if (!itinerario) return;
    setCargando(true);
    setError(null);
    const fallo = await onAgregar(itinerario);
    setCargando(false);
    if (fallo) {
      setError(fallo);
      return;
    }
    onClose();
  }

  return (
    <FormModal
      title="Generar itinerario"
      subtitle={`${fechaCorta(viaje.fecha_inicio, true)} → ${fechaCorta(viaje.fecha_fin, true)}`}
      dirty={dirty}
      saving={cargando}
      error={error}
      submitLabel={itinerario ? `Agregar ${totalActividades} actividades` : "Generar"}
      savingLabel={itinerario ? "Agregando..." : "Generando..."}
      onClose={onClose}
      onSubmit={itinerario ? agregar : generar}
    >
      {!itinerario ? (
        <>
          <label>Destino</label>
          <input
            type="text"
            autoFocus
            placeholder="Ej: Roma"
            value={destino}
            onChange={(e) => setDestino(e.target.value)}
          />
          <label>¿Qué te gusta hacer? (opcional)</label>
          <textarea
            rows={3}
            placeholder="Ej: me gusta comer y caminar, ritmo tranquilo"
            value={preferencias}
            onChange={(e) => setPreferencias(e.target.value)}
          />
        </>
      ) : (
        <>
          <p className="card-sub">
            Revisá la propuesta. Las actividades se suman a las que ya tenés; no se borra nada.
          </p>
          {itinerario.dias.length === 0 && <p className="empty">No llegaron días en la propuesta.</p>}
          <ul className="itinerario-preview">
            {itinerario.dias.map((dia) => (
              <li key={dia.fecha}>
                <strong>{fechaLarga(dia.fecha)}</strong>
                {dia.titulo && <span className="card-sub"> · {dia.titulo}</span>}
                <ul>
                  {dia.actividades.map((a, i) => (
                    <li key={i}>
                      {a.hora_inicio && <span className="itinerario-hora">{a.hora_inicio}</span>}
                      {a.titulo}
                      {a.ubicacion && <span className="card-sub"> · {a.ubicacion}</span>}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <button type="button" className="btn-secundario" onClick={() => setItinerario(null)}>
            ← Cambiar preferencias
          </button>
        </>
      )}
    </FormModal>
  );
}
