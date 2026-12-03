
const { query } = require('../config/db');

async function listar({ busqueda, activa, limite, offset }) {
  const cond = [];
  const params = [];

  if (busqueda) {
    params.push(`%${busqueda}%`);
    cond.push(`nombre_tarifa ILIKE $${params.length}`);
  }

  if (activa !== undefined) {
    params.push(activa);
    cond.push(`activa = $${params.length}`);
  }

  const where = cond.length ? `WHERE ${cond.join(' AND ')}` : '';

  const total = await query(
    `SELECT COUNT(*)::int AS total FROM tarifas ${where}`,
    params
  );

  params.push(limite, offset);

  const { rows } = await query(
    `SELECT id_tarifa, nombre_tarifa, peso_min_kg, peso_max_kg,
            precio_base, precio_kg_extra, activa
     FROM tarifas
     ${where}
     ORDER BY id_tarifa DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return { filas: rows, total: total.rows[0].total };
}

async function buscarPorId(id) {
  const { rows } = await query(
    `SELECT id_tarifa, nombre_tarifa, peso_min_kg, peso_max_kg,
            precio_base, precio_kg_extra, activa
     FROM tarifas
     WHERE id_tarifa = $1`,
    [id]
  );

  return rows[0] || null;
}

async function crear(datos) {
  const { rows } = await query(
    `INSERT INTO tarifas
      (nombre_tarifa, peso_min_kg, peso_max_kg,
       precio_base, precio_kg_extra, activa)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id_tarifa`,
    [
      datos.nombre_tarifa,
      datos.peso_min_kg,
      datos.peso_max_kg,
      datos.precio_base,
      datos.precio_kg_extra,
      datos.activa ?? true
    ]
  );

  return rows[0].id_tarifa;
}

async function actualizar(id, datos) {
  await query(
    `UPDATE tarifas
     SET nombre_tarifa = $1,
         peso_min_kg = $2,
         peso_max_kg = $3,
         precio_base = $4,
         precio_kg_extra = $5
     WHERE id_tarifa = $6`,
    [
      datos.nombre_tarifa,
      datos.peso_min_kg,
      datos.peso_max_kg,
      datos.precio_base,
      datos.precio_kg_extra,
      id
    ]
  );
}

async function cambiarEstado(id, activa) {
  await query(
    'UPDATE tarifas SET activa = $1 WHERE id_tarifa = $2',
    [activa, id]
  );
}

module.exports = {
  listar,
  buscarPorId,
  crear,
  actualizar,
  cambiarEstado
};
