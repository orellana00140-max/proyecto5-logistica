const { query } = require('../config/db');

async function insertar({ id_usuario, modulo, accion, descripcion, ip_origen }) {
  await query(
    `INSERT INTO bitacora (id_usuario, modulo, accion, descripcion, ip_origen)
     VALUES ($1, $2, $3, $4, $5)`,
    [id_usuario, modulo, accion, descripcion, ip_origen]
  );
}

async function listar({ modulo, id_usuario, desde, hasta, limite, offset }) {
  const cond = [];
  const params = [];
  if (modulo) { params.push(modulo); cond.push(`b.modulo = $${params.length}`); }
  if (id_usuario) { params.push(id_usuario); cond.push(`b.id_usuario = $${params.length}`); }
  if (desde) { params.push(desde); cond.push(`b.fecha_hora >= $${params.length}`); }
  if (hasta) { params.push(hasta); cond.push(`b.fecha_hora < ($${params.length}::date + 1)`); }
  const where = cond.length ? `WHERE ${cond.join(' AND ')}` : '';

  const total = await query(`SELECT COUNT(*)::int AS total FROM bitacora b ${where}`, params);

  params.push(limite, offset);
  const { rows } = await query(
    `SELECT b.id_bitacora, b.modulo, b.accion, b.descripcion, b.ip_origen, b.fecha_hora,
            u.nombre_completo AS usuario
     FROM bitacora b LEFT JOIN usuarios u ON u.id_usuario = b.id_usuario
     ${where}
     ORDER BY b.fecha_hora DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return { filas: rows, total: total.rows[0].total };
}

module.exports = { insertar, listar };
