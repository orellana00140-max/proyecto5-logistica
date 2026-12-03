
const { query } = require('../config/db');

async function listar({ busqueda, limite, offset }) {
  const params = [];
  let where = '';

  if (busqueda) {
    params.push(`%${busqueda}%`);
    where = `WHERE descripcion ILIKE $${params.length}`;
  }

  const total = await query(
    `SELECT COUNT(*)::int AS total FROM paquetes ${where}`,
    params
  );

  params.push(limite, offset);

  const { rows } = await query(
    `SELECT id_paquete, descripcion, peso_kg, largo_cm,
            ancho_cm, alto_cm, valor_declarado, fragil, fecha_registro
     FROM paquetes
     ${where}
     ORDER BY id_paquete DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return { filas: rows, total: total.rows[0].total };
}

async function buscarPorId(id) {
  const { rows } = await query(
    `SELECT id_paquete, descripcion, peso_kg, largo_cm,
            ancho_cm, alto_cm, valor_declarado, fragil, fecha_registro
     FROM paquetes
     WHERE id_paquete = $1`,
    [id]
  );

  return rows[0] || null;
}

async function crear(datos) {
  const { rows } = await query(
    `INSERT INTO paquetes
      (descripcion, peso_kg, largo_cm, ancho_cm, alto_cm,
       valor_declarado, fragil)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id_paquete`,
    [
      datos.descripcion,
      datos.peso_kg,
      datos.largo_cm,
      datos.ancho_cm,
      datos.alto_cm,
      datos.valor_declarado,
      datos.fragil
    ]
  );

  return rows[0].id_paquete;
}

async function actualizar(id, datos) {
  await query(
    `UPDATE paquetes
     SET descripcion = $1,
         peso_kg = $2,
         largo_cm = $3,
         ancho_cm = $4,
         alto_cm = $5,
         valor_declarado = $6,
         fragil = $7
     WHERE id_paquete = $8`,
    [
      datos.descripcion,
      datos.peso_kg,
      datos.largo_cm,
      datos.ancho_cm,
      datos.alto_cm,
      datos.valor_declarado,
      datos.fragil,
      id
    ]
  );
}

async function eliminar(id) {
  await query(
    'DELETE FROM paquetes WHERE id_paquete = $1',
    [id]
  );
}

module.exports = {
  listar,
  buscarPorId,
  crear,
  actualizar,
  eliminar
};
