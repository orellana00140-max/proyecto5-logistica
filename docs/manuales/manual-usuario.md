# Manual de usuario — Sistema de Gestión Logística y Paquetería

## 1. ¿Para qué sirve el sistema?

Permite registrar clientes, paquetes y envíos, seguir el recorrido de cada paquete (tracking), emitir facturas y consultar indicadores y reportes de la empresa de paquetería.

## 2. Ingreso al sistema

1. Abra el navegador y entre a la dirección del sistema (en desarrollo: `http://localhost:5173`).
2. Escriba su **correo** y **contraseña** y presione **Entrar**.
3. Para terminar, presione **Salir** (arriba a la derecha). Su nombre y su rol aparecen en la barra superior.

| Rol | Qué puede hacer |
|---|---|
| **Administrador** | Todo el sistema: usuarios, tarifas, sucursales, bitácora, anular facturas, además de lo del Operador. |
| **Operador** | Clientes, paquetes, envíos, tracking, facturas, dashboard y reportes. |
| **Cliente** | Solo consultar el rastreo de sus envíos. |

> Si ve el mensaje "No tiene permisos para ver esta página", su rol no tiene acceso a ese módulo.

## 3. Menú principal

A la izquierda está el menú: Dashboard, Envíos, Rastreo, Clientes, Paquetes, Facturas, Sucursales, Tarifas, Reportes, Usuarios y Bitácora. Solo verá las opciones permitidas para su rol.

## 4. Dashboard

Muestra un resumen del negocio:
- **Tarjetas:** envíos totales y de hoy, en proceso, entregados, ingresos cobrados, por cobrar, clientes activos, sucursales activas y envíos sin facturar.
- **Gráficas:** envíos por estado, envíos de los últimos 7 días e ingresos por mes.
- **Últimos envíos:** los 5 más recientes.

## 5. Clientes

- **Buscar / filtrar:** escriba en el buscador o filtre por estado y tipo de documento.
- **Nuevo cliente:** botón **Nuevo cliente**, llene tipo y número de documento (DNI, RTN o Pasaporte), nombre, teléfono, correo, dirección y ciudad, y **Guardar**.
- **Editar:** botón **Editar** en la fila.
- **Activar / Desactivar:** un cliente inactivo no puede usarse en envíos nuevos.

## 6. Sucursales y Tarifas (Administrador)

- **Sucursales:** registre agencias con código, nombre, ciudad, departamento, dirección y teléfono. Puede editarlas y activarlas o desactivarlas.
- **Tarifas:** cada tarifa define un rango de peso, un precio base y un precio por kg extra. Los rangos no deben solaparse. Desactive una tarifa para que deje de aplicarse.

## 7. Paquetes

1. Presione **Nuevo paquete**.
2. Indique descripción, peso (kg), medidas (largo, ancho, alto en cm), valor declarado y si es **frágil**.
3. **Guardar.** Un paquete solo puede tener un envío.

## 8. Envíos

1. Entre a **Envíos** y presione **Nuevo envío**.
2. Elija **remitente**, **destinatario** (deben ser distintos), **paquete**, **sucursal de origen** y **de destino**, escriba la **dirección de entrega** y, si desea, la fecha estimada.
3. Presione **Registrar envío**. El sistema:
   - genera el código de seguimiento `TRK-AAAA-#####` (ejemplo: `TRK-2026-00003`),
   - calcula el costo según el peso del paquete y la tarifa,
   - deja el envío en estado **Registrado**.
4. La lista permite buscar por código o nombre y filtrar por estado.

## 9. Rastreo (Tracking)

- **Consultar:** escriba el código `TRK-…` y presione **Buscar**. Verá el estado actual y el historial completo con fecha, sucursal y responsable.
- **Actualizar estado (Administrador y Operador):** el envío avanza **siempre al siguiente estado**, sin saltos ni retrocesos:

  `Registrado → Recibido en bodega → En tránsito → En distribución → Entregado`

  Puede agregar una observación y la sucursal donde ocurrió el cambio.

## 10. Facturas

- **Ver facturas:** listado con número, envío, cliente, total, método y estado. Use el buscador o filtre por estado de pago.
- **Emitir factura:**
  1. Presione **Nueva factura**.
  2. Elija un envío sin facturar.
  3. Elija a quién facturar (remitente o destinatario), el método de pago (Efectivo, Tarjeta o Transferencia) y si queda **Pagada** o **Pendiente**.
  4. **Emitir factura.** El número se genera como `FAC-AAAA-#####`. El subtotal es el costo del envío más **ISV 15 %**.
- **Ver detalle** y **PDF:** botones **Ver** y **PDF** en cada fila.
- **Marcar pagada:** disponible para facturas pendientes.
- **Anular (solo Administrador):** pide confirmación y no se puede deshacer.
- Cada envío admite **una sola** factura.

## 11. Reportes

1. Elija el tipo: **Envíos**, **Ingresos (facturas)** o **Envíos por sucursal**.
2. Opcional: rango de fechas (*Desde / Hasta*) y, en el reporte de envíos, estado y sucursal.
3. Presione **Generar** para verlo en pantalla con sus totales.
4. Use **Exportar Excel** o **Exportar PDF** para descargarlo.

## 12. Usuarios y Bitácora (Administrador)

- **Usuarios:** crear usuarios con su rol, editar datos, activar/desactivar y restablecer contraseñas (mínimo 8 caracteres).
- **Bitácora:** registro de lo que hace cada usuario (ingresos, altas, cambios, reportes). Se puede filtrar por módulo y fechas.

## 13. Mensajes y problemas frecuentes

| Mensaje | Qué hacer |
|---|---|
| "Token inválido o expirado" | Su sesión venció. Ingrese de nuevo. |
| "Ese paquete ya tiene un envío registrado" | Elija otro paquete o registre uno nuevo. |
| "No hay una tarifa activa para un peso de X kg" | Pida al Administrador crear/activar una tarifa para ese rango. |
| "Secuencia de estado inválida" | Solo se puede pasar al estado siguiente; revise el estado actual. |
| "Ese envío ya tiene una factura" | Cada envío se factura una sola vez. |
| "No se pudo conectar con el servidor" | El servicio no está disponible; avise a soporte técnico. |
