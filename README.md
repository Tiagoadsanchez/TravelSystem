# System Planner

Tu planner personal: notas, lugares, contactos, listas, recordatorios y viajes (con agenda día a día y gastos).

## Cómo correrlo localmente

1. **Instalar Node.js** (si no lo tenés): https://nodejs.org (versión 18 o superior)

2. **Instalar dependencias**, parado dentro de la carpeta del proyecto:

   ```bash
   npm install
   ```

3. **Configurar las variables de entorno:**

   - Copiá el archivo `.env.local.example` y renombralo a `.env.local`
   - Completá con tus datos reales de Supabase:
     - `NEXT_PUBLIC_SUPABASE_URL`: Settings → Data API → API URL (sin el `/rest/v1/` al final)
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Settings → API Keys → Publishable key

4. **Correr el proyecto en modo desarrollo:**

   ```bash
   npm run dev
   ```

5. Abrí el navegador en [http://localhost:3010](http://localhost:3010)

## Preparar la base de datos (Supabase)

En Supabase → **SQL Editor**, corré los scripts en este orden:

| # | Script | Qué hace |
|---|--------|----------|
| 0 | `esquema_viajes.sql` | Tablas base: `viajes`, `dias`, `eventos`, `categorias`, `checklist_items`. **Ojo:** este archivo no está en el repo todavía. |
| 1 | `supabase_auth_rls.sql` | Login con Supabase Auth y RLS: cada usuario ve solo sus viajes |
| 2 | `supabase_categorias_crud.sql` | Permite crear, editar y borrar categorías desde la app |
| 3 | `supabase_notas.sql` | Notas del viaje, de cada día y de cada actividad |
| 4 | `supabase_viajeros.sql` | Viajeros y quién va en cada viaje |
| 5 | `supabase_gastos.sql` | Gastos por viaje |
| 6 | `supabase_libreta.sql` | Notas, lugares, contactos, listas y recordatorios |

Si te falta alguno, la app sigue andando, pero esa sección aparece vacía o da error.

## Qué hace la app

**Día a día**

- **Inicio:** recordatorios de hoy, notas fijadas, próximos cumpleaños y tu próximo viaje
- **Notas:** con etiquetas, buscador y notas fijadas
- **Recordatorios:** con fecha y hora opcional
- **Listas:** listas de tareas con ítems para tildar
- **Lugares:** restaurantes, bares, comercios, etc., con estado ("quiero ir", "fui", "favorito") y puntaje
- **Contactos:** con teléfono, email y cumpleaños

**Viajes**

- **Mis viajes:** crear, editar y borrar viajes
- **Detalle del viaje** (`/viaje/[id]`): agenda día por día, vista de mes y resumen, notas, viajeros y checklist
- **Generar itinerario:** botón en el detalle del viaje que propone días y actividades a partir de tus preferencias (por ahora devuelve datos de ejemplo, todavía no usa IA)
- **Gastos:** por viaje, con totales por moneda
- **Viajeros:** fichas con datos y documento de cada persona
- **Categorías:** con color, para organizar actividades y gastos

**Cuenta**

- Login con email y contraseña (Supabase Auth), y recuperación de contraseña por email
- Seguridad con Row Level Security: cada usuario ve solo sus datos

## Estructura del proyecto

- `app/`: las páginas (Next.js App Router). `app/api/itinerario` es la API del itinerario.
- `components/`: componentes de la interfaz (modales, tarjetas, sidebar)
- `lib/data/`: funciones que leen y escriben en Supabase, una por tabla
- `lib/`: tipos, fechas, formato de dinero y el cliente de Supabase

## Tecnologías

Next.js 14, React 18, TypeScript, Supabase (Postgres + Auth), date-fns, react-big-calendar y lucide-react.

## Próximos pasos

- Conectar la API del itinerario a una IA real (hoy devuelve datos de ejemplo)
- Subir `esquema_viajes.sql` al repo para poder armar la base desde cero
