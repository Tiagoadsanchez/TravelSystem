import { ImageResponse } from "next/og";
import { COLOR_APP } from "@/lib/marca";

// Ícono de la app (brújula blanca sobre el verde principal), dibujado en código:
// así no hay que mantener PNGs a mano y todos los tamaños salen iguales.

interface OpcionesIcono {
  tamano: number;
  redondeado?: boolean; // false = cuadrado completo (el sistema le pone su propia forma)
}

export function iconoApp({ tamano, redondeado = false }: OpcionesIcono) {
  // la brújula ocupa la mitad: queda dentro de la "zona segura" de los íconos adaptables
  const glifo = Math.round(tamano * 0.56);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: COLOR_APP,
          borderRadius: redondeado ? tamano * 0.22 : 0,
        }}
      >
        <svg
          width={glifo}
          height={glifo}
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill="white" />
        </svg>
      </div>
    ),
    { width: tamano, height: tamano }
  );
}
