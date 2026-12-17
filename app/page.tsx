"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cake, Plus } from "lucide-react";
import RecordatorioRow from "@/components/recordatorios/RecordatorioRow";
import { listarViajes } from "@/lib/data/viajes";
import { listarRecordatorios, marcarRecordatorio } from "@/lib/data/recordatorios";
import { listarNotas } from "@/lib/data/notas";
import { listarContactos } from "@/lib/data/contactos";
import { diasEntre, diasHastaCumple, fechaCorta, hoyISO, textoCumple } from "@/lib/dates";
import type { Contacto, Nota, Recordatorio, Viaje } from "@/lib/types";

function textoCuentaRegresiva(dias: number): string {
  if (dias === 1) return "mañana";
  return `faltan ${dias} días`;
}

const DIAS_CUMPLES = 30;

export default function Inicio() {
  const [viajes, setViajes] = useState<Viaje[]>([]);
  const [recordatorios, setRecordatorios] = useState<Recordatorio[]>([]);
  const [notas, setNotas] = useState<Nota[]>([]);
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // si las tablas del día a día todavía no existen en Supabase, avisamos en vez de romper
  const [faltaLibreta, setFaltaLibreta] = useState(false);

  async function cargar() {
    const [v, r, n, c] = await Promise.all([
      listarViajes(),
      listarRecordatorios(),
      listarNotas(),
      listarContactos(),
    ]);
    if (v.error) setError(v.error.message);
    else setViajes(v.data ?? []);
    setFaltaLibreta(Boolean(r.error || n.error || c.error));
    setRecordatorios(r.data);
    setNotas(n.data);
    setContactos(c.data);
    setLoading(false);
  }

  useEffect(() => {
    cargar();
  }, []);

  async function marcar(r: Recordatorio) {
    const { error } = await marcarRecordatorio(r.id, !r.completado);
    if (error) setError(error.message);
    else await cargar();
  }

  const hoy = hoyISO();
  const proximos = viajes.filter((v) => v.fecha_inicio > hoy);
  const enCurso = viajes.filter((v) => v.fecha_inicio <= hoy && v.fecha_fin >= hoy);

  // viajes viene ordenado por fecha de inicio: el primero de cada lista es el más cercano
  const destacado = enCurso[0] ?? proximos[0] ?? null;

  let etiqueta = "";
  let detalle = "";
  let progreso: number | null = null;

  if (destacado) {
    const rango = `${fechaCorta(destacado.fecha_inicio, true)} → ${fechaCorta(destacado.fecha_fin, true)}`;
    if (destacado.fecha_inicio <= hoy) {
      const total = diasEntre(destacado.fecha_inicio, destacado.fecha_fin) + 1;
      const actual = diasEntre(destacado.fecha_inicio, hoy) + 1;
      etiqueta = "En curso ahora";
      detalle = `Día ${actual} de ${total} · ${rango}`;
      progreso = (actual / total) * 100;
    } else {
      etiqueta = "Tu próximo viaje";
      detalle = `${textoCuentaRegresiva(diasEntre(hoy, destacado.fecha_inicio))} · ${rango}`;
    }
  }

  const paraHoy = recordatorios.filter((r) => !r.completado && r.fecha <= hoy);
  const proximosRecordatorios = recordatorios.filter((r) => !r.completado && r.fecha > hoy).slice(0, 3);
  const fijadas = notas.filter((n) => n.fijada);
  const cumples = contactos
    .filter((c) => c.cumpleanos)
    .map((c) => ({ contacto: c, dias: diasHastaCumple(c.cumpleanos as string, hoy) }))
    .filter((x) => x.dias <= DIAS_CUMPLES)
    .sort((a, b) => a.dias - b.dias);

  return (
    <div>
      <h1>Inicio</h1>
      <p className="card-sub">Tu día a día y tus viajes, en un solo lugar.</p>

      {error && <p className="error">{error}</p>}
      {loading && <p className="empty">Cargando...</p>}

      {!loading && !error && destacado && (
        <Link href={`/viaje/${destacado.id}`} className="hero">
          <div className="hero-label">{etiqueta}</div>
          <div className="hero-title">{destacado.nombre}</div>
          <div className="hero-meta">{detalle}</div>
          {progreso !== null && (
            <div className="hero-progress" aria-hidden="true">
              <div style={{ width: `${progreso}%` }} />
            </div>
          )}
        </Link>
      )}

      {!loading && !error && !destacado && (
        <Link href="/viajes" className="hero hero-empty">
          <div className="hero-label">Sin viajes por delante</div>
          <div className="hero-title">Planificá tu próximo viaje</div>
          <div className="hero-meta">Armá el itinerario día por día, con viajeros, gastos y notas.</div>
          <span className="hero-cta">
            <Plus size={16} aria-hidden="true" /> Crear viaje
          </span>
        </Link>
      )}

      {!loading && !error && faltaLibreta && (
        <p className="error">
          Las secciones del día a día todavía no están creadas en la base. Corré{" "}
          <code>supabase_libreta.sql</code> en Supabase → SQL Editor.
        </p>
      )}

      {!loading && !error && !faltaLibreta && (
        <div className="inicio-grid">
          <div className="panel">
            <h2 className="panel-title">
              <Link href="/recordatorios">Para hoy</Link>
            </h2>
            {paraHoy.length === 0 && <p className="empty">Nada pendiente para hoy.</p>}
            {paraHoy.map((r) => (
              <RecordatorioRow
                key={r.id}
                recordatorio={r}
                viajeNombre={null}
                vencido={r.fecha < hoy}
                onMarcar={() => marcar(r)}
              />
            ))}
            {proximosRecordatorios.length > 0 && (
              <>
                <div className="card-sub" style={{ marginTop: 12 }}>
                  Lo que viene
                </div>
                {proximosRecordatorios.map((r) => (
                  <RecordatorioRow key={r.id} recordatorio={r} viajeNombre={null} onMarcar={() => marcar(r)} />
                ))}
              </>
            )}
            <Link href="/recordatorios" className="btn-add">
              <Plus size={16} aria-hidden="true" /> Agregar recordatorio
            </Link>
          </div>

          <div className="side-col">
            {fijadas.map((n) => (
              <Link href="/notas" className="nota-card nota-libre fijada card-link" key={n.id}>
                <strong>{n.titulo}</strong>
                {n.contenido && <p className="nota-texto">{n.contenido}</p>}
              </Link>
            ))}

            {cumples.length > 0 && (
              <div className="panel">
                <h2 className="panel-title">
                  <Link href="/contactos">Cumpleaños cerca</Link>
                </h2>
                {cumples.map(({ contacto, dias }) => (
                  <div className="checklist-item" key={contacto.id}>
                    <span className={dias <= 7 ? "cumple-cerca" : ""}>
                      <Cake size={14} aria-hidden="true" /> {contacto.nombre}
                    </span>
                    <span className="card-sub">{textoCumple(dias)}</span>
                  </div>
                ))}
              </div>
            )}

            {fijadas.length === 0 && cumples.length === 0 && (
              <div className="panel">
                <h2 className="panel-title">Nota fijada</h2>
                <p className="empty">Fijá una nota para tenerla siempre a mano en el inicio.</p>
                <Link href="/notas" className="btn-add">
                  <Plus size={16} aria-hidden="true" /> Ir a Notas
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {!loading && !error && (
        <p style={{ marginTop: 20 }}>
          <Link href="/viajes" className="btn-link">
            Ver todos los viajes →
          </Link>
        </p>
      )}
    </div>
  );
}
