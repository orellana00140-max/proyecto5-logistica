const { validationResult } = require('express-validator');
const AppError = require('../utils/appError');

// Se pone después de las reglas de express-validator en la ruta
module.exports = (req, res, next) => {
  const resultado = validationResult(req);
  if (resultado.isEmpty()) return next();
  const detalles = resultado.array().map((e) => ({ campo: e.path, mensaje: e.msg }));
  next(new AppError('Datos inválidos', 400, detalles));
};
