const AppError = require('../utils/appError');

const ROLES = {
  ADMIN: 'Administrador',
  OPERADOR: 'Operador',
  CLIENTE: 'Cliente'
};

// Uso: router.post('/', verificarToken, permitirRoles(ROLES.ADMIN, ROLES.OPERADOR), controller.crear)
const permitirRoles = (...permitidos) => (req, res, next) => {
  if (!req.usuario || !permitidos.includes(req.usuario.rol)) {
    return next(new AppError('No tiene permisos para realizar esta acción', 403));
  }
  next();
};

module.exports = { ROLES, permitirRoles };
