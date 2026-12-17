import type { MetadataRoute } from "next";
import { COLOR_APP, FONDO_APP } from "@/lib/marca";

// Permite instalar la app en el celular ("Agregar a pantalla de inicio")
// y que abra a pantalla completa, sin la barra del navegador.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "System Planner",
    short_name: "Planner",
    description: "Notas, lugares, contactos, listas, recordatorios y viajes en un solo lugar",
    lang: "es",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: FONDO_APP,
    theme_color: COLOR_APP,
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
