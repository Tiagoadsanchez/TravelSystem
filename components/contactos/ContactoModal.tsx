"use client";

import { useState } from "react";
import FormModal from "@/components/FormModal";
import type { DatosContacto } from "@/lib/data/contactos";
import type { Contacto } from "@/lib/types";

interface ContactoModalProps {
  contacto: Contacto | null; // null = contacto nuevo
  onSave: (datos: DatosContacto) => Promise<string | null>;
  onClose: () => void;
}

export default function ContactoModal({ contacto, onSave, onClose }: ContactoModalProps) {
  const inicial = {
    nombre: contacto?.nombre ?? "",
    relacion: contacto?.relacion ?? "",
    telefono: contacto?.telefono ?? "",
    email: contacto?.email ?? "",
    direccion: contacto?.direccion ?? "",
    cumpleanos: contacto?.cumpleanos ?? "",
    notas: contacto?.notas ?? "",
  };

  const [nombre, setNombre] = useState(inicial.nombre);
  const [relacion, setRelacion] = useState(inicial.relacion);
  const [telefono, setTelefono] = useState(inicial.telefono);
  const [email, setEmail] = useState(inicial.email);
  const [direccion, setDireccion] = useState(inicial.direccion);
  const [cumpleanos, setCumpleanos] = useState(inicial.cumpleanos);
  const [notas, setNotas] = useState(inicial.notas);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty =
    nombre !== inicial.nombre ||
    relacion !== inicial.relacion ||
    telefono !== inicial.telefono ||
    email !== inicial.email ||
    direccion !== inicial.direccion ||
    cumpleanos !== inicial.cumpleanos ||
    notas !== inicial.notas;

  async function guardar() {
    if (!nombre.trim()) {
      setError("Ponele un nombre al contacto.");
      return;
    }
    setSaving(true);
    setError(null);
    const fallo = await onSave({
      nombre: nombre.trim(),
      relacion: relacion.trim() || null,
      telefono: telefono.trim() || null,
      email: email.trim() || null,
      direccion: direccion.trim() || null,
      cumpleanos: cumpleanos || null,
      notas: notas.trim() || null,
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
      title={contacto ? "Editar contacto" : "Nuevo contacto"}
      dirty={dirty}
      saving={saving}
      error={error}
      onClose={onClose}
      onSubmit={guardar}
    >
      <div className="form-row">
        <div>
          <label>Nombre</label>
          <input type="text" autoFocus value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </div>
        <div>
          <label>Relación (opcional)</label>
          <input
            type="text"
            placeholder="Ej: plomero, amiga, dentista"
            value={relacion}
            onChange={(e) => setRelacion(e.target.value)}
          />
        </div>
      </div>

      <div className="form-row">
        <div>
          <label>Teléfono</label>
          <input type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
        </div>
        <div>
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      </div>

      <div className="form-row">
        <div>
          <label>Dirección</label>
          <input type="text" value={direccion} onChange={(e) => setDireccion(e.target.value)} />
        </div>
        <div>
          <label>Cumpleaños</label>
          <input type="date" value={cumpleanos} onChange={(e) => setCumpleanos(e.target.value)} />
        </div>
      </div>

      <label>Notas</label>
      <textarea value={notas} onChange={(e) => setNotas(e.target.value)} />
    </FormModal>
  );
}
