"use client";

import { useEffect, useMemo, useState } from "react";
import { Cake, Mail, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import ContactoModal from "@/components/contactos/ContactoModal";
import Avatar from "@/components/viajeros/Avatar";
import { useConfirm } from "@/components/ConfirmProvider";
import {
  actualizarContacto,
  crearContacto,
  eliminarContacto,
  listarContactos,
  type DatosContacto,
} from "@/lib/data/contactos";
import { diasHastaCumple, fechaCorta, textoCumple } from "@/lib/dates";
import { coincide } from "@/lib/texto";
import type { Contacto } from "@/lib/types";

export default function ContactosPage() {
  const confirmar = useConfirm();
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [editando, setEditando] = useState<Contacto | null | undefined>(undefined);

  async function cargar() {
    const { data, error } = await listarContactos();
    if (error) setError(error.message);
    else {
      setError(null);
      setContactos(data);
    }
    setLoading(false);
  }

  useEffect(() => {
    cargar();
  }, []);

  const visibles = useMemo(
    () => contactos.filter((c) => coincide(busqueda, c.nombre, c.relacion, c.telefono, c.email, c.notas)),
    [contactos, busqueda]
  );

  async function guardar(datos: DatosContacto): Promise<string | null> {
    const res = editando ? await actualizarContacto(editando.id, datos) : await crearContacto(datos);
    if (res.error) return res.error.message;
    await cargar();
    return null;
  }

  async function borrar(c: Contacto) {
    const ok = await confirmar({
      title: "Eliminar contacto",
      message: `¿Eliminar a "${c.nombre}"? No se puede deshacer.`,
      confirmLabel: "Eliminar",
      danger: true,
    });
    if (!ok) return;
    const { error } = await eliminarContacto(c.id);
    if (error) setError(error.message);
    else await cargar();
  }

  return (
    <div>
      <div className="trip-header">
        <div>
          <h1>Contactos</h1>
          <p className="card-sub">Gente y servicios que necesitás tener a mano, con sus cumpleaños.</p>
        </div>
        <button type="button" onClick={() => setEditando(null)}>
          <span className="btn-icon">
            <Plus size={16} aria-hidden="true" />
            Nuevo contacto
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
              placeholder="Buscar por nombre, relación, teléfono..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar contactos"
            />
          </div>

          {contactos.length === 0 && <p className="empty">Todavía no cargaste ningún contacto.</p>}
          {contactos.length > 0 && visibles.length === 0 && <p className="empty">Nada coincide con la búsqueda.</p>}

          <div style={{ marginTop: 16 }}>
            {visibles.map((c) => {
              const cumple = c.cumpleanos ? diasHastaCumple(c.cumpleanos) : null;
              return (
                <div className="card" key={c.id}>
                  <div className="card-row">
                    <div className="persona-row static">
                      <Avatar nombre={c.nombre} />
                      <span className="persona-info">
                        <span className="persona-nombre">
                          {c.nombre}
                          {c.relacion && <span className="persona-relacion"> · {c.relacion}</span>}
                        </span>
                        <span className="links-row">
                          {c.telefono && (
                            <a href={`tel:${c.telefono}`} className="btn-link">
                              <Phone size={14} aria-hidden="true" /> {c.telefono}
                            </a>
                          )}
                          {c.email && (
                            <a href={`mailto:${c.email}`} className="btn-link">
                              <Mail size={14} aria-hidden="true" /> {c.email}
                            </a>
                          )}
                        </span>
                        {c.direccion && <span className="persona-sub">{c.direccion}</span>}
                        {c.cumpleanos && cumple !== null && (
                          <span className={"persona-sub" + (cumple <= 7 ? " cumple-cerca" : "")}>
                            <Cake size={12} aria-hidden="true" /> {fechaCorta(c.cumpleanos)}
                            {cumple <= 30 ? ` · ${textoCumple(cumple)}` : ""}
                          </span>
                        )}
                        {c.notas && <span className="persona-sub">{c.notas}</span>}
                      </span>
                    </div>
                    <div className="row-actions">
                      <button type="button" className="icon-btn" onClick={() => setEditando(c)} aria-label={`Editar ${c.nombre}`} title="Editar">
                        <Pencil size={16} />
                      </button>
                      <button type="button" className="icon-btn" onClick={() => borrar(c)} aria-label={`Eliminar ${c.nombre}`} title="Eliminar">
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
        <ContactoModal contacto={editando} onSave={guardar} onClose={() => setEditando(undefined)} />
      )}
    </div>
  );
}
