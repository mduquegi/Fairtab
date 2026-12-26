# FairTab — Finanzas y Suscripciones Compartidas

> **Demo en vivo:** [https://fairtab-six.vercel.app](https://fairtab-six.vercel.app) *(incluye acceso instantáneo con **Modo Demo en 1 clic** sin registro)*

Aplicación web Full-Stack para gestionar gastos compartidos, facturas con **turnos rotativos de pago** y suscripciones recurrentes entre grupos (compañeros de vivienda, parejas, familias o viajes), con contabilidad exacta al centavo y una interfaz inmersiva construida con **Next.js 16**, **PostgreSQL (Neon)**, **Prisma** y **Three.js**.

---

## Aspectos de Ingeniería Destacados

Más allá de un CRUD tradicional, **FairTab** resuelve problemas reales de consistencia contable, experiencia de usuario y arquitectura:

1. **Precisión financiera en centavos + Rotación *Round-Robin*:**
   - Todos los importes se procesan y almacenan como enteros en su unidad mínima (`amountCents`), evitando errores de punto flotante (`IEEE-754`).
   - En divisiones inexactas (ej. `$10.00` entre 3 personas), el centavo residual rota automáticamente por turno en cada nuevo gasto para eliminar el **sesgo de ordenamiento** (*ordering bias*), evitando que la primera persona de la lista pague siempre de más.
2. **Suscripciones con turnos rotativos e integridad histórica:**
   - Separa la plantilla recurrente (`Subscription`) del hecho contable (`Expense`), de modo que un cambio futuro de tarifa nunca altera los balances de meses pasados.
   - Incluye rotación opcional del pagador (`rotatePayer`): al registrar el cobro de un ciclo, avanza la fecha de corte y transfiere automáticamente el siguiente turno al próximo miembro del grupo.
3. **Simplificación de deudas (*Greedy Matching*) y liquidaciones contables:**
   - Compensa pagos cruzados y minimiza la cantidad de transferencias necesarias para dejar a todo el grupo en saldo cero, registrando liquidaciones (`Settlement`) sin destruir el historial estadístico de gastos.
4. **Transacciones ACID y Control de Acceso (*RBAC*):**
   - Cada gasto y sus divisiones se insertan dentro de transacciones atómicas (`db.$transaction`).
   - Verificación estricta de pertenencia al grupo en servidor y permisos exclusivos de `ADMIN` para modificar especificaciones del grupo (con bloqueo automático de divisa una vez existen movimientos).
5. **Arquitectura híbrida 3D/2D y *Streaming*:**
   - Portada interactiva guiada por *scroll* con **Three.js / React Three Fiber** (`THREE.MathUtils.damp`, iluminación de estudio local sin dependencias HDR externas, carga diferida `ssr: false` y soporte para `prefers-reduced-motion`).
   - Navegación instantánea en **Next.js 16 (Cache Components)** con límites `<Suspense>` y Modo Demo auto-reparable en 1 clic para reclutadores.

---

## Documentación de Ingeniería (`docs/`)

El proyecto fue diseñado siguiendo un flujo documentado paso a paso:

- [**01. Alcance del Producto e Historias de Usuario (PRD)**](docs/01-alcance-mvp.md)
- [**02. Modelo de Datos (Diagrama ER) y Reglas Contables**](docs/02-modelo-de-datos.md)
- [**03. Registro de Decisiones Técnicas (ADRs)**](docs/03-decisiones-tecnicas.md)
- [**04. Hoja de Ruta (Roadmap)**](docs/04-roadmap.md)

---

## Arquitectura (Monolito Modular)

```text
src/
├── app/                  # Rutas de Next.js App Router (/, /login, /register, /dashboard, /groups/[groupId], /join/[code])
├── components/
│   ├── three/            # Escenas 3D en Three.js / React Three Fiber con carga diferida
│   └── ui/               # Componentes visuales transversales (atmosfera, avatares)
├── lib/                  # Infraestructura compartida (Singleton de Prisma + Neon, utilidades de moneda)
└── modules/              # Dominios de negocio desacoplados
    ├── auth/             # Better Auth (servidor, cliente, guardias de sesion y Modo Demo en 1 clic)
    ├── groups/           # Creacion, edicion RBAC e invitaciones por codigo/enlace
    ├── expenses/         # Motor matematico en centavos, transacciones, graficas SVG y pruebas unitarias
    ├── subscriptions/    # Plantillas recurrentes mensuales/anuales con rotacion de pagador
    └── settlements/      # Calculo de balances netos, simplificacion Greedy de deudas y pagos
```

---

## Stack Tecnológico

- **Framework:** Next.js 16 (App Router, Server Actions, Turbopack) + React 19 + TypeScript
- **Estilos y Gráficos:** Tailwind CSS v4, Three.js (`@react-three/fiber`, `@react-three/drei`), SVG vectorial
- **Base de Datos y ORM:** PostgreSQL Serverless (Neon) + Prisma ORM 7 (`@prisma/adapter-neon`)
- **Autenticación y Validación:** Better Auth + Zod
- **Testing:** Node.js Native Test Runner (`node:test`)

---

## Ejecución Local

### 1. Clonar e instalar dependencias
```bash
git clone https://github.com/mduquegi/Fairtab.git
cd Fairtab
npm install
```

### 2. Configurar variables de entorno
Copia el archivo `.env.example` a `.env` y completa tus cadenas de conexión de PostgreSQL (Neon) junto con un secreto aleatorio para Better Auth:
```env
DATABASE_URL="postgresql://usuario:password@ep-ejemplo-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require"
DATABASE_URL_UNPOOLED="postgresql://usuario:password@ep-ejemplo.us-east-2.aws.neon.tech/neondb?sslmode=require"
BETTER_AUTH_SECRET="tu-cadena-aleatoria-segura-de-al-menos-32-caracteres"
BETTER_AUTH_URL="http://localhost:3000"
```

### 3. Aplicar migraciones e iniciar el servidor
```bash
npx prisma migrate deploy
npx prisma generate
npm run dev
```

Abre `http://localhost:3000` en tu navegador (puedes registrarte o pulsar **"Probar Demo en 1 clic"**).

### 4. Ejecutar pruebas unitarias
```bash
npm test
```
