// Los usuarios del script SQL tienen hashes de ejemplo que no sirven para iniciar sesión.
// Este script les pone contraseñas reales (con bcrypt). Ejecutar UNA vez por base de datos:
//   cd backend
//   node src/scripts/seed-passwords.js
const bcrypt = require('bcrypt');
const { pool } = require('../config/db');

const claves = [
  ['admin@logistica.hn', 'Admin123*'],
  ['operador@logistica.hn', 'Operador123*'],
  ['cliente@logistica.hn', 'Cliente123*']
];

(async () => {
  try {
    for (const [correo, clave] of claves) {
      const hash = await bcrypt.hash(clave, 10);
      const r = await pool.query('UPDATE usuarios SET password_hash = $1 WHERE correo = $2', [hash, correo]);
      console.log(`${correo}: ${r.rowCount ? 'contraseña actualizada' : 'NO ENCONTRADO'}`);
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
})();
