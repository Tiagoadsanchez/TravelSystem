"use client";

import { useState } from "react";
import FormModal from "@/components/FormModal";
import ViajeSelect from "@/components/ViajeSelect";
import { parsearEtiquetas } from "@/lib/texto";
import type { DatosNota } from "@/lib/data/notas";
import type { Lugar, Nota, Viaje } from "@/lib/types";

interface NotaEditorModalProps {
  nota: Nota | null; // null = nota nueva
  viajes: Viaje[];
  lugares: Lugar[];
  onSave: (datos: DatosNota) => Promise<string | null>;
  onClose: () => void;
}

export default function NotaEditorModal({ nota, viajes, lugares, onSave, onClose }: NotaEditorModalProps) {
  const inicial = {
    titulo: nota?.titulo ?? "",
    contenido: nota?.contenido ?? "",
    etiquetas: (nota?.etiquetas ?? []).join(", "),
    fijada: nota?.fijada ?? false,
    viajeId: nota?.viaje_id ?? "",
    lugarId: nota?.lugar_id ?? "",
  };

  const [titulo, setTitulo] = useState(inicial.titulo);
  const [contenido, setContenido] = useState(inicial.contenido);
  const [etiquetas, setEtiquetas] = useState(inicial.etiquetas);
  const [fijada, setFijada] = useState(inicial.fijada);
  const [viajeId, setViajeId] = useState(inicial.viajeId);
  const [lugarId, setLugarId] = useState(inicial.lugarId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty =
    titulo !== inicial.titulo ||
    contenido !== inicial.contenido ||
    etiquetas !== inicial.etiquetas ||
    fijada !== inicial.fijada ||
    viajeId !== inicial.viajeId ||
    lugarId !== inicial.lugarId;

  async function guardar() {
    if (!titulo.trim()) {
      setError("Ponele un título a la nota.");
      return;
    }
    setSaving(true);
    setError(null);
    const fallo = await onSave({
      titulo: titulo.trim(),
      contenido: contenido.trim() || null,
      etiquetas: parsearEtiquetas(etiquetas),
      fijada,
      viaje_id: viajeId || null,
      lugar_id: lugarId || null,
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
      title={nota ? "Editar nota" : "Nueva nota"}
      dirty={dirty}
      saving={saving}
      error={error}
      onClose={onClose}
      onSubmit={guardar}
    >
      <label>Título</label>
      <input
        type="text"
        autoFocus
        placeholder="Ej: Series que me recomendaron"
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
      />

      <label>Contenido</label>
      <textarea rows={8} value={contenido} onChange={(e) => setContenido(e.target.value)} />

      <label>Etiquetas (separadas por coma)</label>
      <input type="text" placeholder="ideas, trabajo, casa" value={etiquetas} onChange={(e) => setEtiquetas(e.target.value)} />

      <label className="checkbox-inline">
        <input type="checkbox" checked={fijada} onChange={(e) => setFijada(e.target.checked)} />
        Fijar arriba (también aparece en Inicio)
      </label>

      <div className="form-row">
        <div>
          <ViajeSelect viajes={viajes} value={viajeId} onChange={setViajeId} />
        </div>
        <div>
          <label>Lugar (opcional)</label>
          <select value={lugarId} onChange={(e) => setLugarId(e.target.value)}>
            <option value="">Ninguno</option>
            {lugares.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nombre}
                {l.ciudad ? ` (${l.ciudad})` : ""}
              </option>
            ))}
          </select>
        </div>
      </div>
    </FormModal>
  );
}
