import { iconoApp } from "@/lib/iconoApp";

// Ícono que usa el iPhone al "Agregar a pantalla de inicio"
export const size = { width: 180, height: 180 };
export const contentType = "image/png";
export const runtime = "edge";

export default function AppleIcon() {
  return iconoApp({ tamano: 180 });
}
