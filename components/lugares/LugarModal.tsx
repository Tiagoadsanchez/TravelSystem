"use client";

import { useState } from "react";
import FormModal from "@/components/FormModal";
import ViajeSelect from "@/components/ViajeSelect";
import Estrellas from "@/components/Estrellas";
import { ESTADOS_LUGAR, TIPOS_LUGAR, type DatosLugar } from "@/lib/data/lugares";
import type { EstadoLugar, Lugar, Viaje } from "@/lib/types";

interface LugarModalProps {
  lugar: Lugar | null; // null = lugar nuevo
  viajes: Viaje[];
  onSave: (datos: DatosLugar) => Promise<string | null>;
  onClose: () => void;
}

export default function LugarModal({ lugar, viajes, onSave, onClose }: LugarModalProps) {
  const inicial = {
    nombre: lugar?.nombre ?? "",
    tipo: lugar?.tipo ?? "restaurante",
    direccion: lugar?.direccion ?? "",
    ciudad: lugar?.ciudad ?? "",
    link: lugar?.link ?? "",
    telefono: lugar?.telefono ?? "",
    estado: lugar?.estado ?? ("quiero_ir" as EstadoLugar),
    puntaje: lugar?.puntaje ?? null,
    notas: lugar?.notas ?? "",
    viajeId: lugar?.viaje_id ?? "",
  };

  const [nombre, setNombre] = useState(inicial.nombre);
  const [tipo, setTipo] = useState(inicial.tipo);
  const [direccion, setDireccion] = useState(inicial.direccion);
  const [ciudad, setCiudad] = useState(inicial.ciudad);
  const [link, setLink] = useState(inicial.link);
  const [telefono, setTelefono] = useState(inicial.telefono);
  const [estado, setEstado] = useState<EstadoLugar>(inicial.estado);
  const [puntaje, setPuntaje] = useState<number | null>(inicial.puntaje);
  const [notas, setNotas] = useState(inicial.notas);
  const [viajeId, setViajeId] = useState(inicial.viajeId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty =
    nombre !== inicial.nombre ||
    tipo !== inicial.tipo ||
    direccion !== inicial.direccion ||
    ciudad !== inicial.ciudad ||
    link !== inicial.link ||
    telefono !== inicial.telefono ||
    estado !== inicial.estado ||
    puntaje !== inicial.puntaje ||
    notas !== inicial.notas ||
    viajeId !== inicial.viajeId;

  const tipos = TIPOS_LUGAR.some((t) => t.valor === tipo)
    ? TIPOS_LUGAR
    : [...TIPOS_LUGAR, { valor: tipo, etiqueta: tipo }];

  async function guardar() {
    if (!nombre.trim()) {
      setError("Ponele un nombre al lugar.");
      return;
    }
    setSaving(true);
    setError(null);
    const fallo = await onSave({
      nombre: nombre.trim(),
      tipo,
      direccion: direccion.trim() || null,
      ciudad: ciudad.trim() || null,
      link: link.trim() || null,
      telefono: telefono.trim() || null,
      estado,
      puntaje,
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
      title={lugar ? "Editar lugar" : "Nuevo lugar"}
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
        placeholder="Ej: Café Tortoni"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
      />

      <div className="form-row">
        <div>
          <label>Tipo</label>
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            {tipos.map((t) => (
              <option key={t.valor} value={t.valor}>
                {t.etiqueta}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Estado</label>
          <select value={estado} onChange={(e) => setEstado(e.target.value as EstadoLugar)}>
            {ESTADOS_LUGAR.map((e) => (
              <option key={e.valor} value={e.valor}>
                {e.etiqueta}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div>
          <label>Dirección</label>
          <input type="text" placeholder="Av. de Mayo 825" value={direccion} onChange={(e) => setDireccion(e.target.value)} />
        </div>
        <div>
          <label>Ciudad</label>
          <input type="text" placeholder="Buenos Aires" value={ciudad} onChange={(e) => setCiudad(e.target.value)} />
        </div>
      </div>

      <div className="form-row">
        <div>
          <label>Link (Maps, web, Instagram)</label>
          <input type="text" inputMode="url" placeholder="https://..." value={link} onChange={(e) => setLink(e.target.value)} />
        </div>
        <div>
          <label>Teléfono</label>
          <input type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
        </div>
      </div>

      <label>Puntaje</label>
      <Estrellas valor={puntaje} onChange={setPuntaje} />

      <label>Notas</label>
      <textarea
        placeholder="Qué pedir, horarios, quién lo recomendó..."
        value={notas}
        onChange={(e) => setNotas(e.target.value)}
      />

      <ViajeSelect viajes={viajes} value={viajeId} onChange={setViajeId} />
    </FormModal>
  );
}
