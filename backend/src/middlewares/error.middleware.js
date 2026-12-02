const AppError = require('../utils/appError');

function noEncontrado(req, res, next) {
  next(new AppError(`Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404));
}

// Manejador global: convierte cualquier error en JSON con el código HTTP correcto
function manejarErrores(err, req, res, next) {
  let status = err.status || 500;
  let mensaje = err.message;

  // Errores de PostgreSQL más comunes
  if (err.code === '23505') {
    status = 409; mensaje = 'Ya existe un registro con ese valor (dato duplicado)';
  } else if (err.code === '23503') {
    status = 409; mensaje = 'Operación no permitida: el registro está relacionado con otros datos o referencia algo que no existe';
  } else if (['23502', '23514', '22P02', '22003'].includes(err.code)) {
    status = 400; mensaje = 'Datos inválidos';
  } else if (err.type === 'entity.parse.failed') {
    status = 400; mensaje = 'JSON mal formado';
  } else if (!err.esOperacional && status >= 500) {
    console.error(err);
    mensaje = 'Error interno del servidor';
  }

  const cuerpo = { ok: false, mensaje };
  if (err.detalles) cuerpo.detalles = err.detalles;
  res.status(status).json(cuerpo);
}

module.exports = { noEncontrado, manejarErrores };
