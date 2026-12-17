import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Nunito } from "next/font/google";
import { AuthProvider } from "@/lib/AuthProvider";
import { ConfirmProvider } from "@/components/ConfirmProvider";
import AppShell from "@/components/AppShell";
import { COLOR_APP } from "@/lib/marca";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "System Planner · Tu día a día y tus viajes",
  description: "Notas, lugares, contactos, listas, recordatorios y viajes en un solo lugar",
  applicationName: "System Planner",
  // instalada en iPhone: abre a pantalla completa y con este nombre bajo el ícono
  appleWebApp: {
    capable: true,
    title: "Planner",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: COLOR_APP,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className={nunito.className}>
        <AuthProvider>
          <ConfirmProvider>
            <AppShell>{children}</AppShell>
          </ConfirmProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
