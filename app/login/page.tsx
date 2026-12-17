"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/lib/AuthProvider";

export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [modo, setModo] = useState<"ingresar" | "recuperar">("ingresar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/");
  }, [loading, user, router]);

  function cambiarModo(nuevo: "ingresar" | "recuperar") {
    setModo(nuevo);
    setError(null);
    setAviso(null);
  }

  async function iniciarSesion(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setEnviando(false);
    if (error) {
      setError(
        error.message === "Invalid login credentials"
          ? "Email o contraseña incorrectos."
          : error.message === "Email not confirmed"
            ? "Todavía no confirmaste tu email. Buscá el mail de confirmación de Supabase."
            : error.message
      );
      return;
    }
    router.replace("/");
  }

  async function pedirLink(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      setError("Escribí el email de tu cuenta.");
      return;
    }
    setError(null);
    setEnviando(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/restablecer`,
    });
    setEnviando(false);
    if (error) {
      setError(error.message);
      return;
    }
    // Mismo mensaje exista o no la cuenta, para no revelar qué emails están registrados.
    setAviso("Si ese email tiene cuenta, en unos minutos te llega un link para elegir una contraseña nueva. Revisá también el spam.");
  }

  if (modo === "recuperar") {
    return (
      <div>
        <h1>Recuperar contraseña</h1>
        <p className="card-sub">Te mandamos un link por mail para que elijas una nueva.</p>
        <form onSubmit={pedirLink}>
          <label>Email</label>
          <input
            type="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          {error && <p className="error">{error}</p>}
          {aviso && <p className="aviso">{aviso}</p>}
          <button type="submit" disabled={enviando}>
            {enviando ? "Enviando..." : "Enviarme el link"}
          </button>
          <button type="button" className="btn-link login-alt" onClick={() => cambiarModo("ingresar")}>
            ← Volver a iniciar sesión
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <h1>Iniciar sesión</h1>
      <p className="card-sub">Accedé con tu cuenta para ver tu planner.</p>
      <form onSubmit={iniciarSesion}>
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
        <label>Contraseña</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={enviando}>
          {enviando ? "Ingresando..." : "Ingresar"}
        </button>
        <button type="button" className="btn-link login-alt" onClick={() => cambiarModo("recuperar")}>
          ¿Olvidaste tu contraseña?
        </button>
      </form>
    </div>
  );
}
