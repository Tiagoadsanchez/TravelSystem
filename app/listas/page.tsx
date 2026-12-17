"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import ListaCard from "@/components/listas/ListaCard";
import ListaModal from "@/components/listas/ListaModal";
import { useConfirm } from "@/components/ConfirmProvider";
import {
  actualizarLista,
  agregarItemLista,
  crearLista,
  eliminarItemLista,
  eliminarLista,
  limpiarCompletados,
  listarListas,
  marcarItemLista,
  type DatosLista,
} from "@/lib/data/listas";
import { listarViajes } from "@/lib/data/viajes";
import type { Lista, ListaItem, Viaje } from "@/lib/types";

export default function ListasPage() {
  const confirmar = useConfirm();
  const [listas, setListas] = useState<Lista[]>([]);
  const [viajes, setViajes] = useState<Viaje[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editando, setEditando] = useState<Lista | null | undefined>(undefined);

  async function cargar() {
    const [l, v] = await Promise.all([listarListas(), listarViajes()]);
    if (l.error) setError(l.error.message);
    else {
      setError(null);
      setListas(l.data);
      setViajes(v.data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    cargar();
  }, []);

  const viajePorId = useMemo(() => new Map(viajes.map((v) => [v.id, v])), [viajes]);

  // Las operaciones sobre ítems recargan todo; son listas chicas y así nunca queda desincronizado.
  async function ejecutar(op: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await op;
    if (error) setError(error.message);
    else await cargar();
  }

  async function guardar(datos: DatosLista): Promise<string | null> {
    const res = editando ? await actualizarLista(editando.id, datos) : await crearLista(datos);
    if (res.error) return res.error.message;
    await cargar();
    return null;
  }

  async function borrar(lista: Lista) {
    const ok = await confirmar({
      title: "Eliminar lista",
      message: `¿Eliminar "${lista.nombre}"${lista.lista_items.length > 0 ? ` con ${lista.lista_items.length === 1 ? "su ítem" : `sus ${lista.lista_items.length} ítems`}` : ""}? No se puede deshacer.`,
      confirmLabel: "Eliminar",
      danger: true,
    });
    if (ok) await ejecutar(eliminarLista(lista.id));
  }

  return (
    <div>
      <div className="trip-header">
        <div>
          <h1>Listas</h1>
          <p className="card-sub">Compras, pendientes, cosas para llevar: tildá y listo.</p>
        </div>
        <button type="button" onClick={() => setEditando(null)}>
          <span className="btn-icon">
            <Plus size={16} aria-hidden="true" />
            Nueva lista
          </span>
        </button>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="empty">Cargando...</p>}
      {!loading && !error && listas.length === 0 && <p className="empty">Todavía no armaste ninguna lista.</p>}

      <div className="listas-grid">
        {listas.map((lista) => (
          <ListaCard
            key={lista.id}
            lista={lista}
            viajeNombre={lista.viaje_id ? viajePorId.get(lista.viaje_id)?.nombre ?? null : null}
            onAgregar={(descripcion) => ejecutar(agregarItemLista(lista.id, descripcion))}
            onMarcar={(item: ListaItem) => ejecutar(marcarItemLista(item.id, !item.completado))}
            onEliminarItem={(item: ListaItem) => ejecutar(eliminarItemLista(item.id))}
            onLimpiar={() => ejecutar(limpiarCompletados(lista.id))}
            onEditar={() => setEditando(lista)}
            onEliminar={() => borrar(lista)}
          />
        ))}
      </div>

      {editando !== undefined && (
        <ListaModal lista={editando} viajes={viajes} onSave={guardar} onClose={() => setEditando(undefined)} />
      )}
    </div>
  );
}
