# 01. Alcance del Producto (MVP) — FairTab

> **Propósito de este documento:** Definir con claridad qué problema resuelve **FairTab**, qué funciones entran en la primera versión funcional (MVP) y qué cosas dejamos fuera a propósito para terminar el proyecto con éxito y sin abrumarnos.

---

## 1. Visión general
**FairTab** es una aplicación web para gestionar **gastos compartidos y suscripciones recurrentes** entre grupos de personas (roomies, parejas, amigos o viajes), mostrando de forma transparente quién pagó qué y cuánto debe cada miembro para quedar a mano.

## 2. Público objetivo
1. **Usuarios reales:** Personas que comparten vivienda, viajes o planes familiares de plataformas digitales (Spotify, Netflix, internet, servicios).
2. **Reclutadores técnicos:** Personas que visitarán el proyecto desde el portafolio y necesitan probar la aplicación rápido mediante un **Modo Demo en 1 clic** sin crear una cuenta.

---

## 3. Historias de Usuario del MVP (Fase 1)
Una *historia de usuario* describe una funcionalidad desde el punto de vista de quien usa la app (`Como [rol], quiero [acción], para [beneficio]`).

### Módulo A: Autenticación
- **HU-01:** Como visitante, quiero registrarme e iniciar sesión con mi correo o cuenta de Google para guardar mis grupos de forma segura.

### Módulo B: Grupos y Miembros
- **HU-02:** Como usuario, quiero crear un grupo (ej. *"Apto 302"* o *"Suscripciones Familia"*) para organizar gastos separados por contexto.
- **HU-03:** Como miembro de un grupo, quiero generar un enlace de invitación o agregar participantes para que mis compañeros se unan al grupo.

### Módulo C: Gastos y Suscripciones
- **HU-04:** Como miembro, quiero registrar un **gasto único** (monto, fecha, categoría, quién lo pagó y entre quiénes se divide) para llevar el historial de compras.
- **HU-05:** Como miembro, quiero registrar una **suscripción recurrente** (ej. cobro mensual y día de corte) para no tener que anotar a mano el mismo gasto todos los meses.
- **HU-06:** Como miembro, quiero elegir cómo se divide un gasto (**partes iguales** o **montos exactos**) para adaptarme a casos donde alguien consumió más.

### Módulo D: Balances y Pagos ("Saldar cuentas")
- **HU-07:** Como miembro, quiero ver un resumen claro de mi balance dentro del grupo (*cuánto me deben* o *cuánto debo*) y gráficas simples por categoría.
- **HU-08:** Como miembro, quiero registrar un **pago / liquidación** cuando le transfiero dinero a un compañero, para que nuestra deuda vuelva a cero.

---

## 4. Dirección Visual y Experiencia 3D (Three.js)
Para destacar visualmente en el portafolio como Desarrolladora Creative / Full-Stack, tomaremos como referencia estética y de interacción a [oryzo.ai](https://oryzo.ai/) (del estudio Lusion), adaptándola con equilibrio a una aplicación financiera real:

- **Estética general:** Paleta oscura minimalista y cálida (carbón profundo, acentos crema/metálicos sutiles, iluminación suave y tipografía editorial limpia).
- **Landing Page inmersiva (Three.js / React Three Fiber):**
  - Escena 3D interactiva guiada por el *scroll* (*scroll-driven storytelling*), por ejemplo con tarjetas o fichas tridimensionales que se dividen con física/inercia suave en el espacio para representar visualmente el concepto de "dividir cuentas con justicia".
  - Transición fluida entre la escena 3D de presentación y las vistas 2D del producto + acceso al **Modo Demo**.
- **Equilibrio en el Dashboard interno (Usabilidad + Rendimiento):**
  - Dentro de la app (formularios de gastos, tablas y saldos), priorizaremos **claridad 2D, velocidad y accesibilidad**, manteniendo la misma estética elegante y reservando el 3D únicamente para un detalle puntual (ej. tarjeta interactiva del grupo o indicador visual de balance), evitando sobrecargar la batería o tarjeta gráfica del usuario.

---

## 5. Fase 2: Diferenciador de Portafolio
Una vez funcione el MVP completo, agregaremos:
- **HU-09 (Modo Demo en 1 clic):** Un botón en la página de inicio (*"Probar Demo sin registro"*) que permita entrar a una sesión con grupos, suscripciones y gráficas ya pobladas para que cualquier reclutador explore la app en segundos.

---

## 6. Fuera del alcance (Lo que NO haremos por ahora)
Definir qué **no** entra en esta versión nos protege del *scope creep* (agregar ideas infinitas y nunca terminar):
- No procesaremos dinero real ni conectaremos bancos o pasarelas de pago (FairTab lleva el registro contable de las deudas, los usuarios se pagan por fuera).
- No manejaremos múltiples monedas con conversión en tiempo real en la primera versión (cada grupo usará una moneda definida al crearse).
- No haremos que los formularios o tablas internas dependan de WebGL/3D (para garantizar buena accesibilidad, soporte móvil y tiempos realistas de desarrollo en vacaciones).
- No incluiremos aplicación móvil nativa (la web será *responsive* desde el navegador).
