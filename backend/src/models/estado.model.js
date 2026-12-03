const { query } = require('../config/db');


async function listar() {
  const { rows } = await query(
    `SELECT id_estado, orden_secuencia, nombre_estado, descripcion
     FROM estados
     ORDER BY orden_secuencia ASC`
  );
  return rows;
}


async function buscarPorId(idEstado) {
  const { rows } = await query(
    `SELECT id_estado, orden_secuencia, nombre_estado, descripcion
     FROM estados
     WHERE id_estado = $1`,
    [idEstado]
  );
  return rows[0] || null;
}


async function buscarPorOrden(ordenSecuencia) {
  const { rows } = await query(
    `SELECT id_estado, orden_secuencia, nombre_estado, descripcion
     FROM estados
     WHERE orden_secuencia = $1`,
    [ordenSecuencia]
  );
  return rows[0] || null;
}

module.exports = {
  listar,
  buscarPorId,
  buscarPorOrden
};