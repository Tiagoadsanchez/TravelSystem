"use client";

import { useState, type FormEvent } from "react";
import { Eraser, Pencil, Trash2, X } from "lucide-react";
import type { Lista, ListaItem } from "@/lib/types";

interface ListaCardProps {
  lista: Lista;
  viajeNombre: string | null;
  onAgregar: (descripcion: string) => Promise<void>;
  onMarcar: (item: ListaItem) => void;
  onEliminarItem: (item: ListaItem) => void;
  onLimpiar: () => void;
  onEditar: () => void;
  onEliminar: () => void;
}

export default function ListaCard({
  lista,
  viajeNombre,
  onAgregar,
  onMarcar,
  onEliminarItem,
  onLimpiar,
  onEditar,
  onEliminar,
}: ListaCardProps) {
  const [nuevo, setNuevo] = useState("");
  const items = lista.lista_items;
  const hechos = items.filter((i) => i.completado).length;
  // pendientes primero, después los tachados
  const ordenados = [...items.filter((i) => !i.completado), ...items.filter((i) => i.completado)];

  async function agregar(e: FormEvent) {
    e.preventDefault();
    const texto = nuevo.trim();
    if (!texto) return;
    await onAgregar(texto);
    setNuevo("");
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">{lista.nombre}</h2>
          <span className="card-sub">
            {items.length > 0 ? `${hechos} de ${items.length}` : "Vacía"}
            {viajeNombre ? ` · ${viajeNombre}` : ""}
          </span>
        </div>
        <div className="row-actions">
          {hechos > 0 && (
            <button type="button" className="icon-btn" onClick={onLimpiar} aria-label="Borrar los tachados" title="Borrar los tachados">
              <Eraser size={16} />
            </button>
          )}
          <button type="button" className="icon-btn" onClick={onEditar} aria-label={`Editar ${lista.nombre}`} title="Editar">
            <Pencil size={16} />
          </button>
          <button type="button" className="icon-btn" onClick={onEliminar} aria-label={`Eliminar ${lista.nombre}`} title="Eliminar lista">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {ordenados.map((item) => (
        <div className="checklist-item" key={item.id}>
          <label className="checklist-label">
            <input type="checkbox" checked={item.completado} onChange={() => onMarcar(item)} />
            <span className={item.completado ? "tachado" : ""}>{item.descripcion}</span>
          </label>
          <button
            type="button"
            className="icon-btn"
            onClick={() => onEliminarItem(item)}
            aria-label={`Quitar ${item.descripcion}`}
            title="Quitar"
          >
            <X size={16} />
          </button>
        </div>
      ))}

      <form className="form-plain checklist-add" onSubmit={agregar}>
        <input
          type="text"
          placeholder="Agregar ítem..."
          value={nuevo}
          onChange={(e) => setNuevo(e.target.value)}
          aria-label={`Nuevo ítem en ${lista.nombre}`}
        />
        <button type="submit">Agregar</button>
      </form>
    </div>
  );
}
