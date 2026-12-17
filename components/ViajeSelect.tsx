"use client";

import type { Viaje } from "@/lib/types";

interface ViajeSelectProps {
  viajes: Viaje[];
  value: string; // "" = sin viaje
  onChange: (id: string) => void;
  label?: string;
}

// Vínculo opcional a un viaje, usado en los módulos del día a día.
export default function ViajeSelect({ viajes, value, onChange, label = "Viaje (opcional)" }: ViajeSelectProps) {
  return (
    <>
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Ninguno</option>
        {viajes.map((v) => (
          <option key={v.id} value={v.id}>
            {v.nombre} ({v.fecha_inicio})
          </option>
        ))}
      </select>
    </>
  );
}
