"use client";

import { useState } from "react";
import FormModal from "@/components/FormModal";
import ViajeSelect from "@/components/ViajeSelect";
import type { DatosLista } from "@/lib/data/listas";
import type { Lista, Viaje } from "@/lib/types";

interface ListaModalProps {
  lista: Lista | null; // null = lista nueva
  viajes: Viaje[];
  onSave: (datos: DatosLista) => Promise<string | null>;
  onClose: () => void;
}

export default function ListaModal({ lista, viajes, onSave, onClose }: ListaModalProps) {
  const inicial = { nombre: lista?.nombre ?? "", viajeId: lista?.viaje_id ?? "" };
  const [nombre, setNombre] = useState(inicial.nombre);
  const [viajeId, setViajeId] = useState(inicial.viajeId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = nombre !== inicial.nombre || viajeId !== inicial.viajeId;

  async function guardar() {
    if (!nombre.trim()) {
      setError("Ponele un nombre a la lista.");
      return;
    }
    setSaving(true);
    setError(null);
    const fallo = await onSave({ nombre: nombre.trim(), viaje_id: viajeId || null });
    setSaving(false);
    if (fallo) {
      setError(fallo);
      return;
    }
    onClose();
  }

  return (
    <FormModal
      title={lista ? "Editar lista" : "Nueva lista"}
      dirty={dirty}
      saving={saving}
      error={error}
      onClose={onClose}
      onSubmit={guardar}
    >
      <label>Nombre</label>
      <input
        type="text"
        autoFocus
        placeholder="Ej: Supermercado, Libros para leer, Valija"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
      />
      <ViajeSelect viajes={viajes} value={viajeId} onChange={setViajeId} />
    </FormModal>
  );
}
