const { query } = require('../config/db');

const DESDE = `
  FROM facturas f
  INNER JOIN envios e ON e.id_envio = f.id_envio
  INNER JOIN clientes c ON c.id_cliente = f.id_cliente_facturar`;

const CAMPOS = `
  f.id_factura, f.numero_factura, f.id_envio, f.id_cliente_facturar,
  f.subtotal, f.impuesto, f.total, f.metodo_pago, f.estado_pago, f.fecha_emision,
  e.codigo_tracking, c.nombre_completo AS cliente, c.numero_documento, c.direccion AS cliente_direccion`;

async function listar({ busqueda, estadoPago, limite, offset }) {
  const cond = [];
  const params = [];

  if (busqueda) {
    params.push(`%${busqueda}%`);
    const n = params.length;
    cond.push(`(f.numero_factura ILIKE $${n} OR e.codigo_tracking ILIKE $${n} OR c.nombre_completo ILIKE $${n})`);
  }
  if (estadoPago) {
    params.push(estadoPago);
    cond.push(`f.estado_pago = $${params.length}`);
  }

  const where = cond.length ? `WHERE ${cond.join(' AND ')}` : '';
  const total = await query(`SELECT COUNT(*)::int AS total ${DESDE} ${where}`, params);

  params.push(limite, offset);
  const { rows } = await query(
    `SELECT ${CAMPOS} ${DESDE} ${where}
     ORDER BY f.id_factura DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return { filas: rows, total: total.rows[0].total };
}

async function buscarPorId(id) {
  const { rows } = await query(`SELECT ${CAMPOS} ${DESDE} WHERE f.id_factura = $1`, [id]);
  return rows[0] || null;
}

// Envíos que todavía no tienen factura (para el formulario de nueva factura)
async function enviosSinFactura() {
  const { rows } = await query(
    `SELECT e.id_envio, e.codigo_tracking, e.costo_envio,
            e.id_remitente, rem.nombre_completo AS remitente,
            e.id_destinatario, dest.nombre_completo AS destinatario
     FROM envios e
     INNER JOIN clientes rem ON rem.id_cliente = e.id_remitente
     INNER JOIN clientes dest ON dest.id_cliente = e.id_destinatario
     WHERE NOT EXISTS (SELECT 1 FROM facturas f WHERE f.id_envio = e.id_envio)
     ORDER BY e.id_envio DESC`
  );
  return rows;
}

// Las funciones siguientes reciben "client" porque se usan dentro de una transacción
async function envioParaFacturar(idEnvio, client) {
  const { rows } = await client.query(
    `SELECT id_envio, id_remitente, id_destinatario, costo_envio,
            EXISTS (SELECT 1 FROM facturas WHERE id_envio = $1) AS facturado
     FROM envios WHERE id_envio = $1`,
    [idEnvio]
  );
  return rows[0] || null;
}

async function siguienteCorrelativo(client) {
  await client.query("SELECT pg_advisory_xact_lock(hashtext('facturas_numero'))");
  const { rows } = await client.query(
    `SELECT a.anio,
            COALESCE(MAX(split_part(f.numero_factura, '-', 3)::int), 0) + 1 AS numero
     FROM (SELECT to_char(CURRENT_DATE, 'YYYY') AS anio) a
     LEFT JOIN facturas f ON f.numero_factura LIKE 'FAC-' || a.anio || '-%'
     GROUP BY a.anio`
  );
  return rows[0];
}

async function crear(d, client) {
  const { rows } = await client.query(
    `INSERT INTO facturas
       (numero_factura, id_envio, id_cliente_facturar, subtotal, impuesto, total, metodo_pago, estado_pago)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id_factura`,
    [d.numero_factura, d.id_envio, d.id_cliente_facturar, d.subtotal, d.impuesto, d.total,
      d.metodo_pago, d.estado_pago]
  );
  return rows[0].id_factura;
}

async function actualizarEstadoPago(id, estadoPago) {
  const { rowCount } = await query(
    'UPDATE facturas SET estado_pago = $1 WHERE id_factura = $2', [estadoPago, id]
  );
  return rowCount > 0;
}

module.exports = {
  listar, buscarPorId, enviosSinFactura, envioParaFacturar,
  siguienteCorrelativo, crear, actualizarEstadoPago
};
