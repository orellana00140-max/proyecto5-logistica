const { query } = require('../config/db');

async function listar() {
  const { rows } = await query(
    'SELECT id_rol, nombre_rol, descripcion FROM roles WHERE estado = TRUE ORDER BY id_rol'
  );
  return rows;
}

module.exports = { listar };
