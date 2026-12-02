const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/appError');

// Exige "Authorization: Bearer <token>". Deja el usuario en req.usuario
function verificarToken(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return next(new AppError('Token no proporcionado', 401));
  }
  try {
    const p = jwt.verify(token, env.jwtSecret);
    req.usuario = { id_usuario: p.id_usuario, id_rol: p.id_rol, rol: p.rol, nombre: p.nombre };
    next();
  } catch (err) {
    next(new AppError('Token inválido o expirado', 401));
  }
}

module.exports = { verificarToken };
