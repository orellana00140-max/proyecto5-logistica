const router = require('express').Router();
const { body, param } = require('express-validator');
const { verificarToken } = require('../middlewares/auth.middleware');
const { permitirRoles, ROLES } = require('../middlewares/roles.middleware');
const validar = require('../middlewares/validar.middleware');
const controller = require('../controllers/tracking.controller');


router.get('/estados', verificarToken, controller.listarEstados);


router.get(
  '/:codigo',
  verificarToken,
  [
    param('codigo')
      .trim()
      .notEmpty()
      .withMessage('El codigo de tracking es obligatorio')
  ],
  validar,
  controller.consultarPorCodigo
);


router.post(
  '/estado',
  verificarToken,
  permitirRoles(ROLES.ADMIN, ROLES.OPERADOR),
  [
    body('id_envio')
      .isInt({ min: 1 })
      .withMessage('id_envio debe ser un numero entero positivo'),
    body('id_estado')
      .isInt({ min: 1 })
      .withMessage('id_estado debe ser un numero entero positivo'),
    body('id_sucursal')
      .optional({ nullable: true, checkFalsy: true })
      .isInt({ min: 1 })
      .withMessage('id_sucursal debe ser un numero entero positivo'),
    body('observacion')
      .optional({ nullable: true })
      .isString()
      .isLength({ max: 500 })
      .withMessage('La observacion no puede exceder los 500 caracteres')
  ],
  validar,
  controller.actualizarEstado
);

module.exports = router;