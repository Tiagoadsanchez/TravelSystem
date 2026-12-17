import { iconoApp } from "@/lib/iconoApp";

// Favicon de la pestaña del navegador
export const size = { width: 32, height: 32 };
export const contentType = "image/png";
export const runtime = "edge";

export default function Icon() {
  return iconoApp({ tamano: 32, redondeado: true });
}
