function iniciales(nombre: string): string {
  // solo letras y números: "[Prueba] Juan" -> "PJ", no "[J"
  const partes = nombre
    .split(/\s+/)
    .map((p) => p.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean);
  if (partes.length === 0) return "?";
  const primera = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primera + ultima).toUpperCase();
}

export default function Avatar({ nombre }: { nombre: string }) {
  return (
    <span className="avatar" aria-hidden="true">
      {iniciales(nombre)}
    </span>
  );
}
