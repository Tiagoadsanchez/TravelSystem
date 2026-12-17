// Para buscar sin importar mayúsculas ni tildes: "Café" encuentra "cafe".
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export function coincide(busqueda: string, ...campos: (string | null | undefined)[]): boolean {
  const q = normalizar(busqueda);
  if (!q) return true;
  return campos.some((c) => c && normalizar(c).includes(q));
}

// "playa, comida ,  Ideas" -> ["playa", "comida", "ideas"] (sin repetidos)
export function parsearEtiquetas(texto: string): string[] {
  const vistas = new Set<string>();
  for (const parte of texto.split(",")) {
    const e = parte.trim().toLowerCase();
    if (e) vistas.add(e);
  }
  return Array.from(vistas);
}

// Un link escrito sin protocolo ("maps.app.goo.gl/x") igual tiene que abrir bien.
export function urlSegura(link: string): string {
  return /^https?:\/\//i.test(link) ? link : `https://${link}`;
}
