# Diagrama de arquitectura

Sistema de Gestión Logística y Paquetería — Node.js + Express + PostgreSQL.

```mermaid
flowchart TB
    U["Usuario<br/>Administrador · Operador · Cliente"]

    subgraph F["Frontend (Vite + JavaScript + Bootstrap) :5173"]
        direction TB
        P["Router y páginas"] --> S["Servicios (axios + token JWT)"]
    end

    subgraph B["Backend (Node.js + Express) :3000"]
        direction TB
        R["Rutas /api"] --> M["Middlewares<br/>JWT · roles · validación"]
        M --> C["Controladores"]
        C --> SV["Servicios<br/>reglas de negocio"]
        SV --> MO["Modelos<br/>SQL parametrizado"]
        C -.-> BI["Bitácora"]
        BI --> MO
    end

    DB[("PostgreSQL<br/>base logistica")]

    U --> P
    S -- "HTTP / JSON" --> R
    MO -- "pool pg" --> DB
```

## Capas

| Capa | Responsabilidad |
|---|---|
| Páginas | Interfaz y validación de formularios |
| Servicios del frontend | Llamadas a la API con el token |
| Rutas y middlewares | Autenticación, permisos y validación de datos |
| Controladores | Reciben la petición, responden y registran en bitácora |
| Servicios del backend | Reglas de negocio y transacciones |
| Modelos | Consultas SQL |
| PostgreSQL | Almacenamiento normalizado (3FN) |

Los errores de cualquier capa llegan al manejador global, que responde en formato `{ ok, mensaje, detalles? }`.

## Flujo: registrar un envío

```mermaid
sequenceDiagram
    actor O as Operador
    participant F as Frontend
    participant A as API
    participant D as PostgreSQL
    O->>F: Llena el formulario
    F->>A: POST /api/envios (JWT)
    A->>A: Verifica token, rol y datos
    A->>D: BEGIN
    A->>D: Valida referencias y busca tarifa por peso
    A->>D: Genera TRK-AAAA-#35;#35;#35;#35;#35;
    A->>D: Inserta envío e historial inicial
    A->>D: COMMIT
    A->>D: Registra en bitácora
    A-->>F: 201 con el envío creado
    F-->>O: Muestra código y costo
```
