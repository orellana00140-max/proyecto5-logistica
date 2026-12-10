const { query } = require('../config/db');

const DESDE = `
  FROM envios e
  INNER JOIN estados est ON est.id_estado = e.id_estado_actual
  INNER JOIN clientes rem ON rem.id_cliente = e.id_remitente
  INNER JOIN clientes dest ON dest.id_cliente = e.id_destinatario
  INNER JOIN sucursales so ON so.id_sucursal = e.id_sucursal_origen
  INNER JOIN sucursales sd ON sd.id_sucursal = e.id_sucursal_destino
  INNER JOIN paquetes p ON p.id_paquete = e.id_paquete
  INNER JOIN tarifas t ON t.id_tarifa = e.id_tarifa`;

const CAMPOS = `
  e.id_envio, e.codigo_tracking, e.direccion_entrega, e.costo_envio, e.fecha_creacion,
  to_char(e.fecha_estimada_entrega, 'YYYY-MM-DD') AS fecha_estimada_entrega,
  est.id_estado, est.orden_secuencia AS estado_orden, est.nombre_estado AS estado,
  rem.nombre_completo AS remitente, dest.nombre_completo AS destinatario,
  so.nombre AS sucursal_origen, sd.nombre AS sucursal_destino,
  p.descripcion AS paquete, p.peso_kg, t.nombre_tarifa AS tarifa`;

async function listar({ busqueda, idEstado, limite, offset }) {
  const cond = [];
  const params = [];

  if (busqueda) {
    params.push(`%${busqueda}%`);
    const n = params.length;
    cond.push(`(e.codigo_tracking ILIKE $${n} OR rem.nombre_completo ILIKE $${n} OR dest.nombre_completo ILIKE $${n})`);
  }
  if (idEstado) {
    params.push(idEstado);
    cond.push(`e.id_estado_actual = $${params.length}`);
  }

  const where = cond.length ? `WHERE ${cond.join(' AND ')}` : '';
  const total = await query(`SELECT COUNT(*)::int AS total ${DESDE} ${where}`, params);

  params.push(limite, offset);
  const { rows } = await query(
    `SELECT ${CAMPOS} ${DESDE} ${where}
     ORDER BY e.id_envio DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return { filas: rows, total: total.rows[0].total };
}

async function buscarPorId(id) {
  const { rows } = await query(`SELECT ${CAMPOS} ${DESDE} WHERE e.id_envio = $1`, [id]);
  return rows[0] || null;
}

// Datos para llenar el formulario de nuevo envío
async function catalogos() {
  const [clientes, sucursales, paquetes, tarifas, estados] = await Promise.all([
    query(`SELECT id_cliente, nombre_completo, numero_documento, direccion, ciudad
           FROM clientes WHERE activo = TRUE ORDER BY nombre_completo`),
    query(`SELECT id_sucursal, nombre, ciudad
           FROM sucursales WHERE activa = TRUE ORDER BY nombre`),
    query(`SELECT p.id_paquete, p.descripcion, p.peso_kg
           FROM paquetes p
           WHERE NOT EXISTS (SELECT 1 FROM envios e WHERE e.id_paquete = p.id_paquete)
           ORDER BY p.id_paquete DESC`),
    query(`SELECT id_tarifa, nombre_tarifa, peso_min_kg, peso_max_kg, precio_base, precio_kg_extra
           FROM tarifas WHERE activa = TRUE ORDER BY peso_min_kg`),
    query(`SELECT id_estado, nombre_estado FROM estados ORDER BY orden_secuencia`)
  ]);

  return {
    clientes: clientes.rows,
    sucursales: sucursales.rows,
    paquetes: paquetes.rows,
    tarifas: tarifas.rows,
    estados: estados.rows
  };
}

// Las siguientes funciones reciben "client" porque se usan dentro de una transacción

async function validarReferencias(datos, client) {
  const { rows } = await client.query(
    `SELECT
       EXISTS (SELECT 1 FROM clientes WHERE id_cliente = $1 AND activo) AS remitente,
       EXISTS (SELECT 1 FROM clientes WHERE id_cliente = $2 AND activo) AS destinatario,
       EXISTS (SELECT 1 FROM sucursales WHERE id_sucursal = $3 AND activa) AS origen,
       EXISTS (SELECT 1 FROM sucursales WHERE id_sucursal = $4 AND activa) AS destino,
       EXISTS (SELECT 1 FROM envios WHERE id_paquete = $5) AS paquete_usado`,
    [datos.id_remitente, datos.id_destinatario, datos.id_sucursal_origen,
      datos.id_sucursal_destino, datos.id_paquete]
  );
  return rows[0];
}

async function pesoPaquete(idPaquete, client) {
  const { rows } = await client.query(
    'SELECT peso_kg FROM paquetes WHERE id_paquete = $1', [idPaquete]
  );
  return rows[0] ? Number(rows[0].peso_kg) : null;
}

async function tarifaPorPeso(peso, client) {
  const { rows } = await client.query(
    `SELECT id_tarifa, peso_min_kg, precio_base, precio_kg_extra
     FROM tarifas
     WHERE activa = TRUE AND $1::numeric BETWEEN peso_min_kg AND peso_max_kg
     ORDER BY peso_min_kg DESC
     LIMIT 1`,
    [peso]
  );
  return rows[0] || null;
}

// Bloquea la generación de códigos hasta que termine la transacción,
// así dos usuarios al mismo tiempo no obtienen el mismo número.
async function siguienteCorrelativo(client) {
  await client.query("SELECT pg_advisory_xact_lock(hashtext('envios_codigo_tracking'))");
  const { rows } = await client.query(
    `SELECT a.anio,
            COALESCE(MAX(split_part(e.codigo_tracking, '-', 3)::int), 0) + 1 AS numero
     FROM (SELECT to_char(CURRENT_DATE, 'YYYY') AS anio) a
     LEFT JOIN envios e ON e.codigo_tracking LIKE 'TRK-' || a.anio || '-%'
     GROUP BY a.anio`
  );
  return rows[0];
}

async function estadoInicial(client) {
  const { rows } = await client.query('SELECT id_estado FROM estados WHERE orden_secuencia = 1');
  return rows[0].id_estado;
}

async function crear(d, client) {
  const { rows } = await client.query(
    `INSERT INTO envios
       (codigo_tracking, id_remitente, id_destinatario, id_paquete, id_sucursal_origen,
        id_sucursal_destino, id_tarifa, id_estado_actual, id_usuario_registro,
        direccion_entrega, costo_envio, fecha_estimada_entrega)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, COALESCE($12::date, CURRENT_DATE + 3))
     RETURNING id_envio`,
    [d.codigo_tracking, d.id_remitente, d.id_destinatario, d.id_paquete, d.id_sucursal_origen,
      d.id_sucursal_destino, d.id_tarifa, d.id_estado_actual, d.id_usuario_registro,
      d.direccion_entrega, d.costo_envio, d.fecha_estimada_entrega || null]
  );
  return rows[0].id_envio;
}

module.exports = {
  listar, buscarPorId, catalogos, validarReferencias, pesoPaquete,
  tarifaPorPeso, siguienteCorrelativo, estadoInicial, crear
};
