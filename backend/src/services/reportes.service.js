const { query } = require('../config/db');
const AppError = require('../utils/appError');

// Todos los reportes devuelven { titulo, columnas:[{campo,titulo}], filas, resumen:[{etiqueta,valor}] }
const dinero = (n) => `L. ${Number(n || 0).toFixed(2)}`;

// Rango de fechas: incluye todo el día "hasta"
function rango(campo, desde, hasta, params, cond) {
  if (desde) { params.push(desde); cond.push(`${campo} >= $${params.length}::date`); }
  if (hasta) { params.push(hasta); cond.push(`${campo} < ($${params.length}::date + 1)`); }
}

async function envios({ desde, hasta, estado }) {
  const params = [];
  const cond = [];
  rango('e.fecha_creacion', desde, hasta, params, cond);
  if (estado) { params.push(estado); cond.push(`e.id_estado_actual = $${params.length}`); }
  const where = cond.length ? `WHERE ${cond.join(' AND ')}` : '';

  const { rows } = await query(
    `SELECT e.codigo_tracking, to_char(e.fecha_creacion, 'YYYY-MM-DD') AS fecha,
            rem.nombre_completo AS remitente, dest.nombre_completo AS destinatario,
            so.nombre AS origen, sd.nombre AS destino, s.nombre_estado AS estado,
            e.costo_envio
     FROM envios e
     JOIN estados s ON s.id_estado = e.id_estado_actual
     JOIN clientes rem ON rem.id_cliente = e.id_remitente
     JOIN clientes dest ON dest.id_cliente = e.id_destinatario
     JOIN sucursales so ON so.id_sucursal = e.id_sucursal_origen
     JOIN sucursales sd ON sd.id_sucursal = e.id_sucursal_destino
     ${where} ORDER BY e.id_envio DESC`,
    params
  );
  const suma = rows.reduce((a, f) => a + Number(f.costo_envio), 0);
  return {
    titulo: 'Reporte de envíos',
    columnas: [
      { campo: 'codigo_tracking', titulo: 'Código' }, { campo: 'fecha', titulo: 'Fecha' },
      { campo: 'remitente', titulo: 'Remitente' }, { campo: 'destinatario', titulo: 'Destinatario' },
      { campo: 'origen', titulo: 'Origen' }, { campo: 'destino', titulo: 'Destino' },
      { campo: 'estado', titulo: 'Estado' }, { campo: 'costo_envio', titulo: 'Costo (L.)' }
    ],
    filas: rows,
    resumen: [{ etiqueta: 'Total de envíos', valor: rows.length }, { etiqueta: 'Suma de costos', valor: dinero(suma) }]
  };
}

async function ingresos({ desde, hasta }) {
  const params = [];
  const cond = [];
  rango('f.fecha_emision', desde, hasta, params, cond);
  const where = cond.length ? `WHERE ${cond.join(' AND ')}` : '';

  const { rows } = await query(
    `SELECT f.numero_factura, to_char(f.fecha_emision, 'YYYY-MM-DD') AS fecha,
            c.nombre_completo AS cliente, f.metodo_pago, f.estado_pago,
            f.subtotal, f.impuesto, f.total
     FROM facturas f JOIN clientes c ON c.id_cliente = f.id_cliente_facturar
     ${where} ORDER BY f.id_factura DESC`,
    params
  );
  const por = (est) => rows.filter((f) => f.estado_pago === est).reduce((a, f) => a + Number(f.total), 0);
  return {
    titulo: 'Reporte de ingresos (facturación)',
    columnas: [
      { campo: 'numero_factura', titulo: 'Factura' }, { campo: 'fecha', titulo: 'Fecha' },
      { campo: 'cliente', titulo: 'Cliente' }, { campo: 'metodo_pago', titulo: 'Pago' },
      { campo: 'estado_pago', titulo: 'Estado' }, { campo: 'subtotal', titulo: 'Subtotal (L.)' },
      { campo: 'impuesto', titulo: 'ISV (L.)' }, { campo: 'total', titulo: 'Total (L.)' }
    ],
    filas: rows,
    resumen: [
      { etiqueta: 'Facturas', valor: rows.length },
      { etiqueta: 'Cobrado', valor: dinero(por('Pagada')) },
      { etiqueta: 'Por cobrar', valor: dinero(por('Pendiente')) },
      { etiqueta: 'Anulado', valor: dinero(por('Anulada')) }
    ]
  };
}

async function sucursales({ desde, hasta }) {
  const params = [];
  const cond = [];
  rango('e.fecha_creacion', desde, hasta, params, cond);
  const extra = cond.length ? `AND ${cond.join(' AND ')}` : '';

  const { rows } = await query(
    `SELECT s.nombre AS sucursal, s.ciudad,
            COUNT(e.id_envio) FILTER (WHERE e.id_sucursal_origen = s.id_sucursal)::int AS enviados,
            COUNT(e.id_envio) FILTER (WHERE e.id_sucursal_destino = s.id_sucursal)::int AS recibidos,
            COALESCE(SUM(e.costo_envio) FILTER (WHERE e.id_sucursal_origen = s.id_sucursal), 0) AS monto_origen
     FROM sucursales s
     LEFT JOIN envios e ON (e.id_sucursal_origen = s.id_sucursal OR e.id_sucursal_destino = s.id_sucursal) ${extra}
     GROUP BY s.id_sucursal ORDER BY enviados DESC, s.nombre`,
    params
  );
  return {
    titulo: 'Reporte de envíos por sucursal',
    columnas: [
      { campo: 'sucursal', titulo: 'Sucursal' }, { campo: 'ciudad', titulo: 'Ciudad' },
      { campo: 'enviados', titulo: 'Envíos originados' }, { campo: 'recibidos', titulo: 'Envíos recibidos' },
      { campo: 'monto_origen', titulo: 'Monto originado (L.)' }
    ],
    filas: rows,
    resumen: [{ etiqueta: 'Sucursales', valor: rows.length }]
  };
}

const TIPOS = { envios, ingresos, sucursales };

async function generar(tipo, filtros) {
  if (!TIPOS[tipo]) throw new AppError('Tipo de reporte no válido', 400);
  return TIPOS[tipo](filtros);
}

module.exports = { generar };
