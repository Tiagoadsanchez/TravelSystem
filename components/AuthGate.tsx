"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthProvider";

// Páginas que se ven sin sesión iniciada.
export const RUTAS_PUBLICAS = ["/login", "/restablecer"];

export default function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const publica = RUTAS_PUBLICAS.includes(pathname);

  useEffect(() => {
    if (!loading && !user && !publica) {
      router.replace("/login");
    }
  }, [loading, user, publica, router]);

  if (loading) return <p className="empty">Cargando...</p>;
  if (!user && !publica) return null;

  return <>{children}</>;
}
