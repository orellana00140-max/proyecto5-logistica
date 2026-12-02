const { Pool } = require('pg');
const env = require('./env');

const pool = new Pool(env.db);

pool.on('error', (err) => {
  console.error('Error inesperado en el pool de PostgreSQL:', err.message);
});

// Consulta simple. SIEMPRE con parámetros: query('SELECT * FROM x WHERE id = $1', [id])
const query = (texto, params) => pool.query(texto, params);

// Para operaciones críticas (varias tablas a la vez). Si algo falla hace ROLLBACK solo.
// Uso:
//   await conTransaccion(async (client) => {
//     await client.query('INSERT ...', [..]);
//     await client.query('INSERT ...', [..]);
//   });
async function conTransaccion(callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const resultado = await callback(client);
    await client.query('COMMIT');
    return resultado;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, query, conTransaccion };
