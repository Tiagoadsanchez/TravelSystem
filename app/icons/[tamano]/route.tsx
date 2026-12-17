import { iconoApp } from "@/lib/iconoApp";

// Íconos del manifest para Android / Chrome: /icons/192 y /icons/512
const TAMANOS = [192, 512];

export const runtime = "edge";

export function GET(_request: Request, { params }: { params: { tamano: string } }) {
  const tamano = Number(params.tamano);
  if (!TAMANOS.includes(tamano)) return new Response("No existe", { status: 404 });
  return iconoApp({ tamano });
}
