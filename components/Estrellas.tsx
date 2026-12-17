"use client";

import { Star } from "lucide-react";

interface EstrellasProps {
  valor: number | null;
  onChange?: (valor: number | null) => void; // sin onChange = solo lectura
}

export default function Estrellas({ valor, onChange }: EstrellasProps) {
  const actual = valor ?? 0;
  if (!onChange) {
    if (!valor) return null;
    return (
      <span className="estrellas" aria-label={`${valor} de 5`} title={`${valor} de 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={13} className={n <= actual ? "llena" : ""} aria-hidden="true" />
        ))}
      </span>
    );
  }
  return (
    <span className="estrellas editable" role="radiogroup" aria-label="Puntaje">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={n === actual}
          aria-label={`${n} de 5`}
          // tocar la misma estrella de nuevo borra el puntaje
          onClick={() => onChange(n === actual ? null : n)}
        >
          <Star size={20} className={n <= actual ? "llena" : ""} aria-hidden="true" />
        </button>
      ))}
    </span>
  );
}
