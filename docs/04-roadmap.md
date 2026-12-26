# 04. Hoja de Ruta (Roadmap) — FairTab

> **Propósito de este documento:** Ser nuestra brújula durante las vacaciones. Dividimos el proyecto en **8 etapas pequeñas y ordenadas**. Iremos marcando con `[x]` cada tarea a medida que la terminemos juntas para que siempre sepas dónde estamos y qué sigue.

---

## Etapa 0: Planificación y Documentación Base
- [x] Definir alcance e historias de usuario (`01-alcance-mvp.md`).
- [x] Diseñar modelo Entidad-Relación y reglas financieras en centavos (`02-modelo-de-datos.md`).
- [x] Documentar decisiones de arquitectura / ADRs (`03-decisiones-tecnicas.md`).
- [x] Crear hoja de ruta paso a paso (`04-roadmap.md`).
- [x] Hacer nuestro primer *commit* en Git con la documentación base.

## Etapa 1: Cimientos del Proyecto y Estética Base
- [x] Inicializar proyecto **Next.js + TypeScript + Tailwind CSS** en la carpeta `Fairtab`.
- [x] Crear la estructura de carpetas de nuestro **Monolito Modular** (`src/modules/...`, `src/components/...`, `src/lib/...`).
- [x] Configurar la paleta de colores oscura/cálida inspirada en `oryzo.ai` y las fuentes tipográficas.

## Etapa 2: Base de Datos PostgreSQL y Prisma
- [x] Crear base de datos gratuita en **Neon** y conectar la variable `DATABASE_URL` en `.env`.
- [x] Instalar **Prisma** y traducir nuestras 7 tablas del diagrama ER al archivo `schema.prisma`.
- [x] Ejecutar la primera migración y verificar las tablas en Prisma Studio.

## Etapa 3: Autenticación de Usuarios
- [x] Configurar **Better Auth** conectado a nuestra base de datos con Prisma.
- [x] Crear pantallas minimalistas de Registro e Inicio de Sesión.
- [x] Proteger las rutas privadas (`/dashboard`) para que solo entren usuarios autenticados.

## Etapa 4: Núcleo Financiero — Grupos, Gastos y Suscripciones
- [x] Módulo de **Grupos**: crear grupo, ver mis grupos y unirse mediante código/link de invitación.
- [x] Función matemática segura de división en centavos (partes iguales con reparto del centavo sobrante y montos exactos) + pruebas rápidas.
- [x] Módulo de **Gastos únicos**: formulario validado con Zod + guardado con transacción (`prisma.$transaction`).
- [x] Módulo de **Suscripciones recurrentes**: registrar plantilla mensual/anual y generar su cobro en gastos.

## Etapa 5: Balances, Liquidaciones y Gráficas
- [x] Implementar el cálculo del **Balance Neto** por miembro dentro del grupo (*quién debe a quién*).
- [x] Módulo de **Liquidaciones (`Settlements`)**: botón *"Saldar cuenta"* para registrar transferencias entre compañeros.
- [x] Gráfica limpia de distribución de gastos por categoría en el dashboard del grupo.

## Etapa 6: Experiencia 3D con Three.js (Landing Page estilo Oryzo)
> *Nota de orden:* Construimos la escena 3D después de tener el motor funcional para que, al terminar la portada, el botón de entrada lleve directamente a una aplicación real y viva.
- [x] Instalar `three`, `@react-three/fiber` y `@react-three/drei`.
- [x] Construir escena 3D con iluminación cálida, materiales metálicos/mate e inercia suave.
- [x] Conectar la animación 3D con el *scroll* de la página (*scroll-driven storytelling*) y transición fluida hacia las secciones 2D.

## Etapa 7: Modo Demo en 1 Clic, Pulido y Despliegue
- [x] Crear script de datos de ejemplo (*seed*) y botón **"Probar Modo Demo"** sin registro para reclutadores.
- [x] Revisar diseño *responsive* en pantallas de celular y estados de carga/error.
- [x] Redactar el `README.md` público con capturas/GIF y enlaces a nuestra carpeta `docs/`.
- [x] Desplegar gratis en **Vercel** y probar la URL pública final (`https://fairtab-six.vercel.app`).
