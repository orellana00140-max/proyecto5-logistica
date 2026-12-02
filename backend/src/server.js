const app = require('./app');
const env = require('./config/env');
const { pool } = require('./config/db');

async function iniciar() {
  try {
    await pool.query('SELECT 1');
    console.log('Conexión a PostgreSQL correcta');
  } catch (err) {
    console.error('No se pudo conectar a PostgreSQL:', err.message);
    console.error('Revise backend/.env (DB_NAME, DB_USER, DB_PASSWORD) y que PostgreSQL esté encendido.');
    process.exit(1);
  }
  app.listen(env.port, () => console.log(`API lista en http://localhost:${env.port}/api/salud`));
}

iniciar();
