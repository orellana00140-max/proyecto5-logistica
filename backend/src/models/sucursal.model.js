const { query } = require('../config/db');

const CAMPOS = `s.id_sucursal, s.codigo_sucursal, s.nombre, s.ciudad, s.departamento,
                s.direccion, s.telefono, s.activa`;

async function listar({ busqueda, activa, departamento, limite, offset }) {
  const cond = [];
  const params = [];
  if (busqueda) {
    params.push(`%${busqueda}%`);
    const i = params.length;
    cond.push(`(s.nombre ILIKE $${i} OR s.codigo_sucursal ILIKE $${i} OR s.ciudad ILIKE $${i})`);
  }
  if (activa !== undefined) { params.push(activa); cond.push(`s.activa = $${params.length}`); }
  if (departamento) { params.push(departamento); cond.push(`s.departamento = $${params.length}`); }
  const where = cond.length ? `WHERE ${cond.join(' AND ')}` : '';

  const total = await query(`SELECT COUNT(*)::int AS total FROM sucursales s ${where}`, params);

  params.push(limite, offset);
  const { rows } = await query(
    `SELECT ${CAMPOS} FROM sucursales s ${where}
     ORDER BY s.nombre ASC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return { filas: rows, total: total.rows[0].total };
}

async function buscarPorId(id) {
  const { rows } = await query(`SELECT ${CAMPOS} FROM sucursales s WHERE s.id_sucursal = $1`, [id]);
  return rows[0] || null;
}

async function buscarPorCodigo(codigo, excluirId = null) {
  const { rows } = await query(
    `SELECT id_sucursal FROM sucursales
     WHERE UPPER(codigo_sucursal) = UPPER($1) AND ($2::int IS NULL OR id_sucursal <> $2)`,
    [codigo, excluirId]
  );
  return rows[0] || null;
}

async function crear(d) {
  const { rows } = await query(
    `INSERT INTO sucursales (codigo_sucursal, nombre, ciudad, departamento, direccion, telefono)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_sucursal`,
    [d.codigo_sucursal, d.nombre, d.ciudad, d.departamento, d.direccion, d.telefono]
  );
  return rows[0].id_sucursal;
}

async function actualizar(id, d) {
  await query(
    `UPDATE sucursales SET codigo_sucursal = $1, nombre = $2, ciudad = $3, departamento = $4,
            direccion = $5, telefono = $6
     WHERE id_sucursal = $7`,
    [d.codigo_sucursal, d.nombre, d.ciudad, d.departamento, d.direccion, d.telefono, id]
  );
}

async function cambiarEstado(id, activa) {
  await query('UPDATE sucursales SET activa = $1 WHERE id_sucursal = $2', [activa, id]);
}

async function contarEnviosEnCurso(id) {
  const { rows } = await query(
    `SELECT COUNT(*)::int AS total
     FROM envios e JOIN estados s ON s.id_estado = e.id_estado_actual
     WHERE (e.id_sucursal_origen = $1 OR e.id_sucursal_destino = $1)
       AND s.orden_secuencia < (SELECT MAX(orden_secuencia) FROM estados)`,
    [id]
  );
  return rows[0].total;
}

module.exports = { listar, buscarPorId, buscarPorCodigo, crear, actualizar, cambiarEstado, contarEnviosEnCurso };
