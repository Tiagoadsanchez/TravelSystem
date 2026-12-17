"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/lib/AuthProvider";

const MINIMO = 8;

// Acá llega el link del mail de recuperación: Supabase inicia una sesión temporal
// con el token del link, y con esa sesión se puede guardar la contraseña nueva.
export default function RestablecerPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [repetida, setRepetida] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < MINIMO) {
      setError(`La contraseña tiene que tener al menos ${MINIMO} caracteres.`);
      return;
    }
    if (password !== repetida) {
      setError("Las dos contraseñas no coinciden.");
      return;
    }
    setError(null);
    setGuardando(true);
    const { error } = await supabase.auth.updateUser({ password });
    setGuardando(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.replace("/");
  }

  if (loading) return <p className="empty">Cargando...</p>;

  if (!user) {
    return (
      <div>
        <h1>El link no es válido</h1>
        <p className="card-sub">Puede que haya vencido o que ya lo hayas usado. Pedí uno nuevo desde el login.</p>
        <p style={{ marginTop: 16 }}>
          <Link href="/login" className="btn-link">
            ← Ir a iniciar sesión
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1>Elegí tu contraseña nueva</h1>
      <p className="card-sub">Para {user.email}</p>
      <form onSubmit={guardar}>
        <label>Contraseña nueva</label>
        <input
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
        />
        <label>Repetila</label>
        <input
          type="password"
          value={repetida}
          onChange={(e) => setRepetida(e.target.value)}
          autoComplete="new-password"
        />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={guardando}>
          {guardando ? "Guardando..." : "Guardar y entrar"}
        </button>
      </form>
    </div>
  );
}
