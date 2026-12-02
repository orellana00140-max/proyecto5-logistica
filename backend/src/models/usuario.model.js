const { query } = require('../config/db');

const CAMPOS = `u.id_usuario, u.id_rol, r.nombre_rol AS rol, u.nombre_completo,
                u.correo, u.telefono, u.activo, u.fecha_creacion`;
const DESDE = 'FROM usuarios u JOIN roles r ON r.id_rol = u.id_rol';

async function buscarPorCorreoConHash(correo) {
  const { rows } = await query(
    `SELECT u.id_usuario, u.id_rol, r.nombre_rol AS rol, u.nombre_completo,
            u.correo, u.password_hash, u.activo
     ${DESDE} WHERE LOWER(u.correo) = LOWER($1)`,
    [correo]
  );
  return rows[0] || null;
}

async function buscarPorId(id) {
  const { rows } = await query(`SELECT ${CAMPOS} ${DESDE} WHERE u.id_usuario = $1`, [id]);
  return rows[0] || null;
}

async function obtenerHash(id) {
  const { rows } = await query('SELECT password_hash FROM usuarios WHERE id_usuario = $1', [id]);
  return rows[0]?.password_hash || null;
}

async function listar({ busqueda, id_rol, activo, limite, offset }) {
  const cond = [];
  const params = [];
  if (busqueda) {
    params.push(`%${busqueda}%`);
    cond.push(`(u.nombre_completo ILIKE $${params.length} OR u.correo ILIKE $${params.length})`);
  }
  if (id_rol) { params.push(id_rol); cond.push(`u.id_rol = $${params.length}`); }
  if (activo !== undefined) { params.push(activo); cond.push(`u.activo = $${params.length}`); }
  const where = cond.length ? `WHERE ${cond.join(' AND ')}` : '';

  const total = await query(`SELECT COUNT(*)::int AS total FROM usuarios u ${where}`, params);

  params.push(limite, offset);
  const { rows } = await query(
    `SELECT ${CAMPOS} ${DESDE} ${where}
     ORDER BY u.id_usuario DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return { filas: rows, total: total.rows[0].total };
}

async function crear({ id_rol, nombre_completo, correo, password_hash, telefono }) {
  const { rows } = await query(
    `INSERT INTO usuarios (id_rol, nombre_completo, correo, password_hash, telefono)
     VALUES ($1, $2, $3, $4, $5) RETURNING id_usuario`,
    [id_rol, nombre_completo, correo, password_hash, telefono || null]
  );
  return rows[0].id_usuario;
}

async function actualizar(id, { id_rol, nombre_completo, correo, telefono }) {
  await query(
    `UPDATE usuarios SET id_rol = $1, nombre_completo = $2, correo = $3, telefono = $4
     WHERE id_usuario = $5`,
    [id_rol, nombre_completo, correo, telefono || null, id]
  );
}

async function cambiarEstado(id, activo) {
  await query('UPDATE usuarios SET activo = $1 WHERE id_usuario = $2', [activo, id]);
}

async function cambiarPassword(id, password_hash) {
  await query('UPDATE usuarios SET password_hash = $1 WHERE id_usuario = $2', [password_hash, id]);
}

module.exports = {
  buscarPorCorreoConHash, buscarPorId, obtenerHash, listar,
  crear, actualizar, cambiarEstado, cambiarPassword
};
