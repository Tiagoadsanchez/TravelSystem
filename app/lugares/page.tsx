"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, MapPin, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import LugarModal from "@/components/lugares/LugarModal";
import Estrellas from "@/components/Estrellas";
import { useConfirm } from "@/components/ConfirmProvider";
import {
  ESTADOS_LUGAR,
  TIPOS_LUGAR,
  actualizarLugar,
  crearLugar,
  eliminarLugar,
  etiquetaEstado,
  etiquetaTipo,
  listarLugares,
  type DatosLugar,
} from "@/lib/data/lugares";
import { listarViajes } from "@/lib/data/viajes";
import { coincide, urlSegura } from "@/lib/texto";
import type { EstadoLugar, Lugar, Viaje } from "@/lib/types";

const TODOS = "todos";

function linkMapa(lugar: Lugar): string | null {
  const consulta = [lugar.nombre, lugar.direccion, lugar.ciudad].filter(Boolean).join(", ");
  if (!lugar.direccion && !lugar.ciudad) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`;
}

export default function LugaresPage() {
  const confirmar = useConfirm();
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [viajes, setViajes] = useState<Viaje[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroTipo, setFiltroTipo] = useState(TODOS);
  const [filtroEstado, setFiltroEstado] = useState<EstadoLugar | typeof TODOS>(TODOS);
  const [editando, setEditando] = useState<Lugar | null | undefined>(undefined);

  async function cargar() {
    const [l, v] = await Promise.all([listarLugares(), listarViajes()]);
    if (l.error) setError(l.error.message);
    else {
      setError(null);
      setLugares(l.data);
      setViajes(v.data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    cargar();
  }, []);

  const viajePorId = useMemo(() => new Map(viajes.map((v) => [v.id, v])), [viajes]);

  const visibles = useMemo(
    () =>
      lugares.filter(
        (l) =>
          (filtroTipo === TODOS || l.tipo === filtroTipo) &&
          (filtroEstado === TODOS || l.estado === filtroEstado) &&
          coincide(busqueda, l.nombre, l.direccion, l.ciudad, l.notas, etiquetaTipo(l.tipo))
      ),
    [lugares, filtroTipo, filtroEstado, busqueda]
  );

  async function guardar(datos: DatosLugar): Promise<string | null> {
    const res = editando ? await actualizarLugar(editando.id, datos) : await crearLugar(datos);
    if (res.error) return res.error.message;
    await cargar();
    return null;
  }

  async function borrar(lugar: Lugar) {
    const ok = await confirmar({
      title: "Eliminar lugar",
      message: `¿Eliminar "${lugar.nombre}"? No se puede deshacer.`,
      confirmLabel: "Eliminar",
      danger: true,
    });
    if (!ok) return;
    const { error } = await eliminarLugar(lugar.id);
    if (error) setError(error.message);
    else await cargar();
  }

  return (
    <div>
      <div className="trip-header">
        <div>
          <h1>Lugares</h1>
          <p className="card-sub">Restaurantes, bares, médicos, comercios: todo lo que querés tener a mano.</p>
        </div>
        <button type="button" onClick={() => setEditando(null)}>
          <span className="btn-icon">
            <Plus size={16} aria-hidden="true" />
            Nuevo lugar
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
              placeholder="Buscar por nombre, ciudad, notas..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar lugares"
            />
            <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)} aria-label="Tipo">
              <option value={TODOS}>Todos los tipos</option>
              {TIPOS_LUGAR.map((t) => (
                <option key={t.valor} value={t.valor}>
                  {t.etiqueta}
                </option>
              ))}
            </select>
            <div className="pill-tabs">
              {[{ valor: TODOS, etiqueta: "Todos" }, ...ESTADOS_LUGAR].map((e) => (
                <button
                  key={e.valor}
                  type="button"
                  className={"pill" + (filtroEstado === e.valor ? " active" : "")}
                  onClick={() => setFiltroEstado(e.valor as EstadoLugar | typeof TODOS)}
                >
                  {e.etiqueta}
                </button>
              ))}
            </div>
          </div>

          {lugares.length === 0 && <p className="empty">Todavía no guardaste ningún lugar.</p>}
          {lugares.length > 0 && visibles.length === 0 && <p className="empty">Nada coincide con el filtro.</p>}

          <div style={{ marginTop: 16 }}>
            {visibles.map((l) => {
              const mapa = linkMapa(l);
              const sub = [etiquetaTipo(l.tipo), l.ciudad, l.viaje_id ? viajePorId.get(l.viaje_id)?.nombre : null].filter(
                Boolean
              );
              return (
                <div className="card" key={l.id}>
                  <div className="card-row">
                    <div className="lugar-info">
                      <div className="card-title">
                        {l.nombre} <span className={`badge badge-${l.estado}`}>{etiquetaEstado(l.estado)}</span>{" "}
                        <Estrellas valor={l.puntaje} />
                      </div>
                      <div className="card-sub">{sub.join(" · ")}</div>
                      {l.direccion && <div className="card-sub">{l.direccion}</div>}
                      {l.notas && <p className="lugar-notas">{l.notas}</p>}
                      <div className="links-row">
                        {mapa && (
                          <a href={mapa} target="_blank" rel="noopener noreferrer" className="btn-link">
                            <MapPin size={14} aria-hidden="true" /> Mapa
                          </a>
                        )}
                        {l.link && (
                          <a href={urlSegura(l.link)} target="_blank" rel="noopener noreferrer" className="btn-link">
                            <ExternalLink size={14} aria-hidden="true" /> Link
                          </a>
                        )}
                        {l.telefono && (
                          <a href={`tel:${l.telefono}`} className="btn-link">
                            <Phone size={14} aria-hidden="true" /> {l.telefono}
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="row-actions">
                      <button type="button" className="icon-btn" onClick={() => setEditando(l)} aria-label={`Editar ${l.nombre}`} title="Editar">
                        <Pencil size={16} />
                      </button>
                      <button type="button" className="icon-btn" onClick={() => borrar(l)} aria-label={`Eliminar ${l.nombre}`} title="Eliminar">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {editando !== undefined && (
        <LugarModal lugar={editando} viajes={viajes} onSave={guardar} onClose={() => setEditando(undefined)} />
      )}
    </div>
  );
}
