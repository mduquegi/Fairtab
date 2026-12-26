# 03. Decisiones Técnicas (ADRs) — FairTab

## Resumen del Stack ($0 / 100% Capa Gratuita)

| Capa | Tecnología elegida | Rol principal |
| :--- | :--- | :--- |
| **Framework Full-Stack** | Next.js (App Router) + TypeScript | Rutas, vistas en React y lógica de servidor en un solo repositorio |
| **Estilos 2D** | Tailwind CSS | Sistema visual oscuro editorial, limpio y *responsive* |
| **Gráficos 3D** | Three.js + React Three Fiber (`@react-three/fiber`, `@react-three/drei`) | Escena 3D guiada por *scroll* en la Landing Page inspirada en `oryzo.ai` |
| **Validación** | Zod | Validar formularios y montos tanto en cliente como en servidor |
| **Base de Datos** | PostgreSQL en Neon (Serverless) | Almacenamiento relacional con transacciones seguras (ACID) |
| **ORM** | Prisma | Esquema legible, migraciones y consultas tipadas en TypeScript |
| **Autenticación** | Better Auth | Registro/login con Email y Google almacenado en nuestra propia BD |
| **Despliegue** | Vercel (Plan Hobby) | Hosting gratuito con HTTPS y despliegue automático desde GitHub |

---

## Registro de Decisiones Clave

### ADR-01: Monolito Modular en Next.js (App Router) vs. Microservicios
- **Contexto:** Debíamos decidir entre construir una sola aplicación unificada (*Monolito Modular*) o dividir el sistema en múltiples servidores independientes (*Microservicios*).
- **Decisión:** Construir un **Monolito Modular** con Next.js (App Router), organizando el código internamente por dominios separados (`auth`, `groups`, `expenses`, `subscriptions`), usando *Server Components* para lecturas y *Server Actions* para mutaciones.
- **Por qué NO Microservicios:**
  1. **Integridad contable:** Al vivir en una sola aplicación y base de datos, podemos usar transacciones ACID directas sin arriesgarnos a fallos de red entre servidores que descuadren los saldos (lo cual exigiría patrones distribuidos complejos como *Sagas*).
  2. **Escala de equipo (*Monolith First*):** Los microservicios resuelven problemas de coordinación en empresas con cientos de desarrolladores; para un equipo pequeño o desarrolladora individual introducen sobreingeniería (*over-engineering*) y lentitud de red innecesaria.
  3. **Costo $0:** Permite desplegar todo en 1 proyecto de Vercel + 1 instancia de PostgreSQL sin agotar capas gratuitas.
  4. **Evolución futura:** Al ser *modular* por carpetas, si algún módulo futuro (ej. procesamiento pesado) necesitara escalar aparte, se podría extraer sin reescribir el resto.
- **Por qué suma en entrevistas:** Demuestra criterio pragmático de arquitectura y dominio del modelo moderno de React (servidor vs. cliente).

### ADR-02: PostgreSQL + Transacciones de Prisma para integridad financiera
- **Contexto:** Cuando alguien registra un gasto de `$30` dividido entre 3 amigos, debemos insertar 1 fila en `EXPENSES` y 3 filas en `EXPENSE_SPLITS`. Si el servidor fallara a la mitad, la contabilidad quedaría rota.
- **Decisión:** Usar PostgreSQL (Neon) con transacciones atómicas de Prisma (`prisma.$transaction`). O se guardan el gasto y todas sus divisiones completas, o no se guarda nada.
- **Por qué no NoSQL (ej. MongoDB):** Los gastos compartidos son altamente relacionales y requieren consistencia estricta al sumar balances.

### ADR-03: Better Auth en nuestra propia base de datos + Modo Demo
- **Contexto:** Necesitamos autenticación real (Email + Google) sin costos ocultos y sin obligar a un reclutador a crear cuenta para ver el proyecto.
- **Decisión:**
  1. **Better Auth** guarda usuarios y sesiones directamente en nuestro PostgreSQL (control total de los datos y costo $0).
  2. **Modo Demo en 1 clic:** Un acceso directo que inicia sesión con un usuario de demostración (`isDemo: true`) conectado a grupos y suscripciones de ejemplo precargados.

### ADR-04: Arquitectura híbrida 3D/2D con Three.js (Rendimiento y Accesibilidad)
- **Contexto:** Queremos el impacto visual cinematográfico de [oryzo.ai](https://oryzo.ai/) con Three.js, pero una escena WebGL pesada en toda la app gastaría batería en móviles y haría lento anotar un gasto rápido.
- **Decisión:**
  1. **Landing Page 3D con carga diferida (*Lazy Loading*):** Usaremos `@react-three/fiber` cargado únicamente en el cliente (`ssr: false`) en la portada pública para contar la historia visual al hacer *scroll*.
  2. **Dashboard 2D de alta velocidad:** La interfaz interna usará componentes 2D limpios en Tailwind CSS (misma paleta carbón/crema cálido), reservando el 3D solo para un detalle ligero opcional y desactivando efectos pesados en pantallas pequeñas o dispositivos con `prefers-reduced-motion`.
- **Por qué suma en entrevistas:** Demuestra que sabes equilibrar **creatividad visual (WebGL)** con **rendimiento web, accesibilidad y experiencia de usuario**.
