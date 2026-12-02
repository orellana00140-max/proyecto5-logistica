const bitacoraModel = require('../models/bitacora.model');

// Registra una acción del usuario. Nunca rompe la petición si falla.
// Uso (dentro de un controller):
//   await registrar(req, 'Clientes', 'CREAR', `Cliente creado: ${nombre}`);
// En el login, donde aún no hay req.usuario, se pasa el id al final.
async function registrar(req, modulo, accion, descripcion = null, idUsuario = null) {
  try {
    await bitacoraModel.insertar({
      id_usuario: idUsuario ?? req.usuario?.id_usuario ?? null,
      modulo,
      accion,
      descripcion,
      ip_origen: req.ip
    });
  } catch (err) {
    console.error('No se pudo escribir en la bitácora:', err.message);
  }
}

module.exports = { registrar };
