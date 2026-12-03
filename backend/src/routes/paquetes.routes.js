
const router = require('express').Router();
const { body, param } = require('express-validator');
const controller = require('../controllers/paquetes.controller');
const { verificarToken } = require('../middlewares/auth.middleware');
const { permitirRoles, ROLES } = require('../middlewares/roles.middleware');
const validar = require('../middlewares/validar.middleware');

router.use(
  verificarToken,
  permitirRoles(ROLES.ADMIN, ROLES.OPERADOR)
);

const idValido = param('id')
  .isInt({ min: 1 })
  .withMessage('ID de paquete inválido');

const camposPaquete = [
  body('descripcion')
    .trim()
    .notEmpty()
    .withMessage('La descripción es obligatoria'),

  body('peso_kg')
    .isFloat({ gt: 0 })
    .withMessage('El peso debe ser mayor que cero'),

  body('largo_cm')
    .isFloat({ gt: 0 })
    .withMessage('El largo debe ser mayor que cero'),

  body('ancho_cm')
    .isFloat({ gt: 0 })
    .withMessage('El ancho debe ser mayor que cero'),

  body('alto_cm')
    .isFloat({ gt: 0 })
    .withMessage('El alto debe ser mayor que cero'),

  body('valor_declarado')
    .isFloat({ min: 0 })
    .withMessage('El valor declarado no puede ser negativo'),

  body('fragil')
    .isBoolean()
    .withMessage('El campo frágil debe ser true o false')
    .toBoolean()
];

router.get('/', controller.listar);

router.get('/:id', idValido, validar, controller.obtener);

router.post('/', ...camposPaquete, validar, controller.crear);

router.put('/:id', idValido, ...camposPaquete, validar, controller.actualizar);

module.exports = router;
