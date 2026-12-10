const { query } = require('../config/db');

const CAMPOS = `c.id_cliente, c.id_usuario, c.tipo_documento, c.numero_documento, c.nombre_completo,
                c.telefono, c.correo, c.direccion, c.ciudad, c.activo, c.fecha_registro`;

async function listar({ busqueda, activo, tipo_documento, limite, offset }) {
  const cond = [];
  const params = [];
  if (busqueda) {
    params.push(`%${busqueda}%`);
    const i = params.length;
    cond.push(`(c.nombre_completo ILIKE $${i} OR c.numero_documento ILIKE $${i}
                OR c.correo ILIKE $${i} OR c.telefono ILIKE $${i})`);
  }
  if (activo !== undefined) { params.push(activo); cond.push(`c.activo = $${params.length}`); }
  if (tipo_documento) { params.push(tipo_documento); cond.push(`c.tipo_documento = $${params.length}`); }
  const where = cond.length ? `WHERE ${cond.join(' AND ')}` : '';

  const total = await query(`SELECT COUNT(*)::int AS total FROM clientes c ${where}`, params);

  params.push(limite, offset);
  const { rows } = await query(
    `SELECT ${CAMPOS} FROM clientes c ${where}
     ORDER BY c.id_cliente DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return { filas: rows, total: total.rows[0].total };
}

async function buscarPorId(id) {
  const { rows } = await query(`SELECT ${CAMPOS} FROM clientes c WHERE c.id_cliente = $1`, [id]);
  return rows[0] || null;
}

// excluirId sirve al editar: el propio cliente no cuenta como duplicado
async function buscarPorDocumento(numero_documento, excluirId = null) {
  const { rows } = await query(
    `SELECT id_cliente FROM clientes
     WHERE LOWER(numero_documento) = LOWER($1) AND ($2::int IS NULL OR id_cliente <> $2)`,
    [numero_documento, excluirId]
  );
  return rows[0] || null;
}

async function crear(d) {
  const { rows } = await query(
    `INSERT INTO clientes (tipo_documento, numero_documento, nombre_completo, telefono, correo, direccion, ciudad)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id_cliente`,
    [d.tipo_documento, d.numero_documento, d.nombre_completo, d.telefono, d.correo, d.direccion, d.ciudad]
  );
  return rows[0].id_cliente;
}

async function actualizar(id, d) {
  await query(
    `UPDATE clientes SET tipo_documento = $1, numero_documento = $2, nombre_completo = $3,
            telefono = $4, correo = $5, direccion = $6, ciudad = $7
     WHERE id_cliente = $8`,
    [d.tipo_documento, d.numero_documento, d.nombre_completo, d.telefono, d.correo, d.direccion, d.ciudad, id]
  );
}

async function cambiarEstado(id, activo) {
  await query('UPDATE clientes SET activo = $1 WHERE id_cliente = $2', [activo, id]);
}

// Envíos que todavía no llegan al último estado del flujo (Entregado)
async function contarEnviosEnCurso(id) {
  const { rows } = await query(
    `SELECT COUNT(*)::int AS total
     FROM envios e JOIN estados s ON s.id_estado = e.id_estado_actual
     WHERE (e.id_remitente = $1 OR e.id_destinatario = $1)
       AND s.orden_secuencia < (SELECT MAX(orden_secuencia) FROM estados)`,
    [id]
  );
  return rows[0].total;
}

module.exports = { listar, buscarPorId, buscarPorDocumento, crear, actualizar, cambiarEstado, contarEnviosEnCurso };
