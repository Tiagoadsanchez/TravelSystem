"use client";

import { useEffect, useMemo, useState } from "react";
import { Pencil, Pin, PinOff, Plus, Trash2 } from "lucide-react";
import NotaEditorModal from "@/components/notas/NotaEditorModal";
import { useConfirm } from "@/components/ConfirmProvider";
import { actualizarNota, crearNota, eliminarNota, listarNotas, type DatosNota } from "@/lib/data/notas";
import { listarViajes } from "@/lib/data/viajes";
import { listarLugares } from "@/lib/data/lugares";
import { fechaCorta, fechaISO } from "@/lib/dates";
import { coincide } from "@/lib/texto";
import type { Lugar, Nota, Viaje } from "@/lib/types";

export default function NotasPage() {
  const confirmar = useConfirm();
  const [notas, setNotas] = useState<Nota[]>([]);
  const [viajes, setViajes] = useState<Viaje[]>([]);
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [etiqueta, setEtiqueta] = useState<string | null>(null);
  const [editando, setEditando] = useState<Nota | null | undefined>(undefined);

  async function cargar() {
    const [n, v, l] = await Promise.all([listarNotas(), listarViajes(), listarLugares()]);
    if (n.error) setError(n.error.message);
    else {
      setError(null);
      setNotas(n.data);
      setViajes(v.data ?? []);
      setLugares(l.error ? [] : l.data);
    }
    setLoading(false);
  }

  useEffect(() => {
    cargar();
  }, []);

  const viajePorId = useMemo(() => new Map(viajes.map((v) => [v.id, v])), [viajes]);
  const lugarPorId = useMemo(() => new Map(lugares.map((l) => [l.id, l])), [lugares]);

  const todasEtiquetas = useMemo(
    () => Array.from(new Set(notas.flatMap((n) => n.etiquetas))).sort(),
    [notas]
  );

  const visibles = useMemo(
    () =>
      notas.filter(
        (n) =>
          (!etiqueta || n.etiquetas.includes(etiqueta)) &&
          coincide(busqueda, n.titulo, n.contenido, n.etiquetas.join(" "))
      ),
    [notas, etiqueta, busqueda]
  );

  async function guardar(datos: DatosNota): Promise<string | null> {
    const res = editando ? await actualizarNota(editando.id, datos) : await crearNota(datos);
    if (res.error) return res.error.message;
    await cargar();
    return null;
  }

  async function alternarFijada(nota: Nota) {
    const { error } = await actualizarNota(nota.id, { fijada: !nota.fijada });
    if (error) setError(error.message);
    else await cargar();
  }

  async function borrar(nota: Nota) {
    const ok = await confirmar({
      title: "Eliminar nota",
      message: `¿Eliminar "${nota.titulo}"? No se puede deshacer.`,
      confirmLabel: "Eliminar",
      danger: true,
    });
    if (!ok) return;
    const { error } = await eliminarNota(nota.id);
    if (error) setError(error.message);
    else await cargar();
  }

  return (
    <div>
      <div className="trip-header">
        <div>
          <h1>Notas</h1>
          <p className="card-sub">Ideas, datos útiles, recomendaciones: lo que no querés olvidarte.</p>
        </div>
        <button type="button" onClick={() => setEditando(null)}>
          <span className="btn-icon">
            <Plus size={16} aria-hidden="true" />
            Nueva nota
          </span>
        </button>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="empty">Cargando...</p>}

      {!loading && !error && (
        <>
          <div className="filtros filtros-wrap">
            <input
              type="search"
              className="busqueda"
              placeholder="Buscar en tus notas..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar notas"
            />
          </div>
          {todasEtiquetas.length > 0 && (
            <div className="chip-row">
              <button type="button" className={"pill" + (etiqueta === null ? " active" : "")} onClick={() => setEtiqueta(null)}>
                Todas
              </button>
              {todasEtiquetas.map((e) => (
                <button
                  key={e}
                  type="button"
                  className={"pill" + (etiqueta === e ? " active" : "")}
                  onClick={() => setEtiqueta(etiqueta === e ? null : e)}
                >
                  #{e}
                </button>
              ))}
            </div>
          )}

          {notas.length === 0 && <p className="empty">Todavía no escribiste ninguna nota.</p>}
          {notas.length > 0 && visibles.length === 0 && <p className="empty">Nada coincide con la búsqueda.</p>}

          <div className="notas-grid">
            {visibles.map((n) => {
              const vinculos = [
                n.viaje_id ? viajePorId.get(n.viaje_id)?.nombre : null,
                n.lugar_id ? lugarPorId.get(n.lugar_id)?.nombre : null,
              ].filter(Boolean);
              return (
                <div className={"nota-card nota-libre" + (n.fijada ? " fijada" : "")} key={n.id}>
                  <div className="panel-header">
                    <button type="button" className="nota-titulo-btn" onClick={() => setEditando(n)}>
                      {n.titulo}
                    </button>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => alternarFijada(n)}
                        aria-label={n.fijada ? `Desfijar ${n.titulo}` : `Fijar ${n.titulo}`}
                        title={n.fijada ? "Desfijar" : "Fijar arriba"}
                      >
                        {n.fijada ? <PinOff size={16} /> : <Pin size={16} />}
                      </button>
                      <button type="button" className="icon-btn" onClick={() => setEditando(n)} aria-label={`Editar ${n.titulo}`} title="Editar">
                        <Pencil size={16} />
                      </button>
                      <button type="button" className="icon-btn" onClick={() => borrar(n)} aria-label={`Eliminar ${n.titulo}`} title="Eliminar">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  {n.contenido && <p className="nota-texto">{n.contenido}</p>}
                  <div className="nota-pie">
                    {n.etiquetas.map((e) => (
                      <span key={e} className="nota-etiqueta">
                        #{e}
                      </span>
                    ))}
                    {vinculos.length > 0 && <span>{vinculos.join(" · ")}</span>}
                    <span className="nota-fecha">{fechaCorta(fechaISO(new Date(n.actualizado_en)), true)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {editando !== undefined && (
        <NotaEditorModal
          nota={editando}
          viajes={viajes}
          lugares={lugares}
          onSave={guardar}
          onClose={() => setEditando(undefined)}
        />
      )}
    </div>
  );
}
