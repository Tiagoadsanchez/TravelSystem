"use client";

import { Pencil, Trash2 } from "lucide-react";
import { fechaCorta, hora } from "@/lib/dates";
import type { Recordatorio } from "@/lib/types";

interface RecordatorioRowProps {
  recordatorio: Recordatorio;
  viajeNombre: string | null;
  vencido?: boolean;
  onMarcar: () => void;
  onEditar?: () => void;
  onEliminar?: () => void;
}

export default function RecordatorioRow({
  recordatorio: r,
  viajeNombre,
  vencido = false,
  onMarcar,
  onEditar,
  onEliminar,
}: RecordatorioRowProps) {
  const detalles = [fechaCorta(r.fecha, true), hora(r.hora) || null, viajeNombre].filter(Boolean);
  return (
    <div className="checklist-item recordatorio-row">
      <label className="checklist-label">
        <input type="checkbox" checked={r.completado} onChange={onMarcar} />
        <span className="recordatorio-info">
          <span className={r.completado ? "tachado" : ""}>{r.titulo}</span>
          <span className={"timeline-sub" + (vencido ? " vencido" : "")}>{detalles.join(" · ")}</span>
          {r.notas && <span className="timeline-sub">{r.notas}</span>}
        </span>
      </label>
      {(onEditar || onEliminar) && (
        <div className="row-actions">
          {onEditar && (
            <button type="button" className="icon-btn" onClick={onEditar} aria-label={`Editar ${r.titulo}`} title="Editar">
              <Pencil size={16} />
            </button>
          )}
          {onEliminar && (
            <button type="button" className="icon-btn" onClick={onEliminar} aria-label={`Eliminar ${r.titulo}`} title="Eliminar">
              <Trash2 size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
