# 02. Modelo de Datos y Reglas de Negocio — FairTab

> **Propósito de este documento:** Diseñar las tablas de nuestra base de datos relacional (PostgreSQL) y las reglas matemáticas del dinero **antes** de escribir el esquema de Prisma. Pensar esto en papel evita tener que rehacer código a mitad del proyecto.

---

## 1. Tres reglas de oro de ingeniería en FairTab

Antes de ver las tablas, estas tres decisiones evitan los errores más comunes en apps financieras:

1. **Nunca usar decimales (`Float`) para dinero → Usar enteros (`amountCents`):**
   En programación, `0.1 + 0.2` da `0.30000000000000004`. Por eso guardaremos todos los montos como **números enteros en la unidad mínima (centavos)**.
   - Ejemplo: `$15.50 USD` se guarda como `1550`. Si un grupo usa pesos sin centavos (ej. `$20.000 COP`), podemos seguir guardándolo multiplicado por 100 (`2000000`) para mantener una sola regla uniforme en todo el código.
   - **El centavo sobrante:** Si dividimos `$10.00` (`1000` centavos) entre 3 personas en partes iguales, no puede dar `333 + 333 + 333 = 999` (se perdería 1 centavo). La regla será repartir el residuo: `334 + 333 + 333 = 1000`. **La suma de las divisiones siempre debe ser igual al total del gasto.**

2. **Separar la Suscripción (plantilla) del Gasto (hecho histórico):**
   Si Netflix cuesta `$15` hoy y en 3 meses sube a `$18` (o entra un cuarto compañero al apartamento), **no queremos que cambien las deudas de los meses pasados**.
   - Por eso, `SUBSCRIPTIONS` es solo la *plantilla recurrente* (cuánto cuesta hoy y cuándo vuelve a cobrarse).
   - Cada vez que se cobra un ciclo, se crea un registro fijo en `EXPENSES` con sus propias divisiones. El pasado nunca se altera.

3. **Los pagos entre amigos (`SETTLEMENTS`) no borran gastos:**
   Cuando Ana le transfiere a Luis lo que le debía, **no borramos ni editamos los gastos anteriores**. Creamos un registro en `SETTLEMENTS` (*"Ana le pagó $25 a Luis"*). Así el historial de cuánto gastó el grupo en supermercado o suscripciones sigue intacto para las gráficas.

---

## 2. Diagrama Entidad-Relación (ER)

*(Vista visual de las 7 tablas conectadas)*

```mermaid
erDiagram
    USERS ||--o{ GROUP_MEMBERS : pertenece
    GROUPS ||--o{ GROUP_MEMBERS : tiene
    GROUPS ||--o{ SUBSCRIPTIONS : gestiona
    GROUPS ||--o{ EXPENSES : registra
    GROUPS ||--o{ SETTLEMENTS : liquida
    USERS ||--o{ EXPENSES : paga
    USERS ||--o{ EXPENSE_SPLITS : asume
    EXPENSES ||--|{ EXPENSE_SPLITS : divide
    SUBSCRIPTIONS ||--o{ EXPENSES : genera
    USERS ||--o{ SETTLEMENTS : transfiere

    USERS {
        string id PK
        string name
        string email
        boolean isDemo
        datetime createdAt
    }

    GROUPS {
        string id PK
        string name
        string currency
        string inviteCode
        datetime createdAt
    }

    GROUP_MEMBERS {
        string id PK
        string groupId FK
        string userId FK
        string role
        datetime joinedAt
    }

    SUBSCRIPTIONS {
        string id PK
        string groupId FK
        string paidById FK
        string name
        int amountCents
        string billingCycle
        int billingDay
        boolean rotatePayer
        boolean isActive
    }

    EXPENSES {
        string id PK
        string groupId FK
        string paidById FK
        string subscriptionId FK
        string title
        string category
        int amountCents
        string splitType
        datetime expenseDate
    }

    EXPENSE_SPLITS {
        string id PK
        string expenseId FK
        string userId FK
        int amountCents
    }

    SETTLEMENTS {
        string id PK
        string groupId FK
        string fromUserId FK
        string toUserId FK
        int amountCents
        datetime paidAt
    }
```

### Diccionario rápido de las 7 tablas
| Tabla | Qué guarda | Campos especiales a recordar |
| :--- | :--- | :--- |
| **`USERS`** | Personas registradas o cuentas de prueba | `isDemo`: marca los usuarios ficticios del Modo Demo |
| **`GROUPS`** | El espacio compartido (ej. *Apto 302*) | `currency` (`USD`, `COP`) e `inviteCode` único para compartir link |
| **`GROUP_MEMBERS`** | Une usuarios con grupos (muchos a muchos) | `role`: puede ser `ADMIN` (creador) o `MEMBER` |
| **`SUBSCRIPTIONS`** | Plantilla de cobros fijos (ej. *Spotify*) | `billingCycle`, `billingDay` (`1-31`) y `rotatePayer` (turnar quién paga cada ciclo) |
| **`EXPENSES`** | Cada gasto real que ocurrió en una fecha | `splitType` (`EQUAL` o `EXACT`) y `subscriptionId` (opcional) |
| **`EXPENSE_SPLITS`** | Cuánto le toca pagar a cada miembro en un gasto | La suma de sus `amountCents` siempre cuadra con `EXPENSES.amountCents` |
| **`SETTLEMENTS`** | Pagos directos entre dos miembros para saldar deuda | Tiene dos llaves hacia `USERS`: `fromUserId` (quien paga) y `toUserId` (quien recibe) |

---

## 3. ¿Cómo se calcula el balance de cada persona en un grupo?

En vez de guardar un campo `saldo` que podría desincronizarse por error, lo calculamos con una fórmula contable limpia sobre los registros del grupo:

`Balance Neto = (Total pagado en EXPENSES) - (Total que le tocaba en EXPENSE_SPLITS) + (Pagos enviados en SETTLEMENTS) - (Pagos recibidos en SETTLEMENTS)`

- **Si el Balance Neto es positivo (`> 0`):** Al usuario **le deben** ese monto en el grupo.
- **Si el Balance Neto es negativo (`< 0`):** El usuario **debe** ese monto al grupo.
- **Si el Balance Neto es `0`:** Está completamente a paz y salvo (*"Even"*).
