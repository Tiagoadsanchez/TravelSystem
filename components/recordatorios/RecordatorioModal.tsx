"use client";

import { useState } from "react";
import FormModal from "@/components/FormModal";
import ViajeSelect from "@/components/ViajeSelect";
import { hora, hoyISO } from "@/lib/dates";
import type { DatosRecordatorio } from "@/lib/data/recordatorios";
import type { Recordatorio, Viaje } from "@/lib/types";

interface RecordatorioModalProps {
  recordatorio: Recordatorio | null; // null = nuevo
  viajes: Viaje[];
  onSave: (datos: DatosRecordatorio) => Promise<string | null>;
  onClose: () => void;
}

export default function RecordatorioModal({ recordatorio, viajes, onSave, onClose }: RecordatorioModalProps) {
  const inicial = {
    titulo: recordatorio?.titulo ?? "",
    fecha: recordatorio?.fecha ?? hoyISO(),
    hora: hora(recordatorio?.hora ?? null),
    notas: recordatorio?.notas ?? "",
    viajeId: recordatorio?.viaje_id ?? "",
  };

  const [titulo, setTitulo] = useState(inicial.titulo);
  const [fecha, setFecha] = useState(inicial.fecha);
  const [horaValor, setHoraValor] = useState(inicial.hora);
  const [notas, setNotas] = useState(inicial.notas);
  const [viajeId, setViajeId] = useState(inicial.viajeId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty =
    titulo !== inicial.titulo ||
    fecha !== inicial.fecha ||
    horaValor !== inicial.hora ||
    notas !== inicial.notas ||
    viajeId !== inicial.viajeId;

  async function guardar() {
    if (!titulo.trim()) {
      setError("Escribí qué tenés que recordar.");
      return;
    }
    if (!fecha) {
      setError("Elegí una fecha.");
      return;
    }
    setSaving(true);
    setError(null);
    const fallo = await onSave({
      titulo: titulo.trim(),
      fecha,
      hora: horaValor || null,
      notas: notas.trim() || null,
      viaje_id: viajeId || null,
    });
    setSaving(false);
    if (fallo) {
      setError(fallo);
      return;
    }
    onClose();
  }

  return (
    <FormModal
      title={recordatorio ? "Editar recordatorio" : "Nuevo recordatorio"}
      dirty={dirty}
      saving={saving}
      error={error}
      onClose={onClose}
      onSubmit={guardar}
    >
      <label>¿Qué tenés que recordar?</label>
      <input
        type="text"
        autoFocus
        placeholder="Ej: Renovar el pasaporte"
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
      />

      <div className="form-row">
        <div>
          <label>Fecha</label>
          <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
        </div>
        <div>
          <label>Hora (opcional)</label>
          <input type="time" value={horaValor} onChange={(e) => setHoraValor(e.target.value)} />
        </div>
      </div>

      <label>Notas</label>
      <textarea value={notas} onChange={(e) => setNotas(e.target.value)} />

      <ViajeSelect viajes={viajes} value={viajeId} onChange={setViajeId} />
    </FormModal>
  );
}
