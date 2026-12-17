"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import RecordatorioModal from "@/components/recordatorios/RecordatorioModal";
import RecordatorioRow from "@/components/recordatorios/RecordatorioRow";
import { useConfirm } from "@/components/ConfirmProvider";
import {
  actualizarRecordatorio,
  crearRecordatorio,
  eliminarRecordatorio,
  listarRecordatorios,
  marcarRecordatorio,
  type DatosRecordatorio,
} from "@/lib/data/recordatorios";
import { listarViajes } from "@/lib/data/viajes";
import { hoyISO } from "@/lib/dates";
import type { Recordatorio, Viaje } from "@/lib/types";

export default function RecordatoriosPage() {
  const confirmar = useConfirm();
  const [recordatorios, setRecordatorios] = useState<Recordatorio[]>([]);
  const [viajes, setViajes] = useState<Viaje[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [verHechos, setVerHechos] = useState(false);
  const [editando, setEditando] = useState<Recordatorio | null | undefined>(undefined);

  async function cargar() {
    const [r, v] = await Promise.all([listarRecordatorios(), listarViajes()]);
    if (r.error) setError(r.error.message);
    else {
      setError(null);
      setRecordatorios(r.data);
      setViajes(v.data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    cargar();
  }, []);

  const viajePorId = useMemo(() => new Map(viajes.map((v) => [v.id, v])), [viajes]);

  const hoy = hoyISO();
  const pendientes = recordatorios.filter((r) => !r.completado);
  const grupos = [
    { titulo: "Atrasados", items: pendientes.filter((r) => r.fecha < hoy), vencido: true },
    { titulo: "Hoy", items: pendientes.filter((r) => r.fecha === hoy), vencido: false },
    { titulo: "Próximos", items: pendientes.filter((r) => r.fecha > hoy), vencido: false },
  ];
  // los hechos, del más reciente al más viejo
  const hechos = recordatorios.filter((r) => r.completado).reverse();

  async function guardar(datos: DatosRecordatorio): Promise<string | null> {
    const res = editando ? await actualizarRecordatorio(editando.id, datos) : await crearRecordatorio(datos);
    if (res.error) return res.error.message;
    await cargar();
    return null;
  }

  async function marcar(r: Recordatorio) {
    const { error } = await marcarRecordatorio(r.id, !r.completado);
    if (error) setError(error.message);
    else await cargar();
  }

  async function borrar(r: Recordatorio) {
    const ok = await confirmar({
      title: "Eliminar recordatorio",
      message: `¿Eliminar "${r.titulo}"? No se puede deshacer.`,
      confirmLabel: "Eliminar",
      danger: true,
    });
    if (!ok) return;
    const { error } = await eliminarRecordatorio(r.id);
    if (error) setError(error.message);
    else await cargar();
  }

  function fila(r: Recordatorio, vencido = false) {
    return (
      <RecordatorioRow
        key={r.id}
        recordatorio={r}
        viajeNombre={r.viaje_id ? viajePorId.get(r.viaje_id)?.nombre ?? null : null}
        vencido={vencido}
        onMarcar={() => marcar(r)}
        onEditar={() => setEditando(r)}
        onEliminar={() => borrar(r)}
      />
    );
  }

  return (
    <div>
      <div className="trip-header">
        <div>
          <h1>Recordatorios</h1>
          <p className="card-sub">Trámites, vencimientos, turnos: lo que tenés que hacer y cuándo.</p>
        </div>
        <button type="button" onClick={() => setEditando(null)}>
          <span className="btn-icon">
            <Plus size={16} aria-hidden="true" />
            Nuevo recordatorio
          </span>
        </button>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="empty">Cargando...</p>}

      {!loading && !error && (
        <>
          {pendientes.length === 0 && <p className="empty">No tenés nada pendiente.</p>}
          {grupos
            .filter((g) => g.items.length > 0)
            .map((g) => (
              <div className="panel" style={{ marginTop: 16 }} key={g.titulo}>
                <h2 className={"panel-title" + (g.vencido ? " vencido" : "")}>
                  {g.titulo} ({g.items.length})
                </h2>
                {g.items.map((r) => fila(r, g.vencido))}
              </div>
            ))}

          {hechos.length > 0 && (
            <p style={{ marginTop: 16 }}>
              <button type="button" className="btn-small" onClick={() => setVerHechos(!verHechos)}>
                {verHechos ? "Ocultar hechos" : `Ver hechos (${hechos.length})`}
              </button>
            </p>
          )}
          {verHechos && hechos.length > 0 && <div className="panel">{hechos.map((r) => fila(r))}</div>}
        </>
      )}

      {editando !== undefined && (
        <RecordatorioModal
          recordatorio={editando}
          viajes={viajes}
          onSave={guardar}
          onClose={() => setEditando(undefined)}
        />
      )}
    </div>
  );
}
