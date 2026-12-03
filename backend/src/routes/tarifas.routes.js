
const router = require('express').Router();
const { body, param } = require('express-validator');
const controller = require('../controllers/tarifas.controller');
const { verificarToken } = require('../middlewares/auth.middleware');
const { permitirRoles, ROLES } = require('../middlewares/roles.middleware');
const validar = require('../middlewares/validar.middleware');

router.use(verificarToken);

// Administradores y operadores pueden consultar tarifas.
router.get(
  '/',
  permitirRoles(ROLES.ADMIN, ROLES.OPERADOR),
  controller.listar
);

router.get(
  '/:id',
  permitirRoles(ROLES.ADMIN, ROLES.OPERADOR),
  param('id').isInt({ min: 1 }).withMessage('ID de tarifa inválido'),
  validar,
  controller.obtener
);

// Solo el administrador puede administrar tarifas.
router.post(
  '/',
  permitirRoles(ROLES.ADMIN),
  body('nombre_tarifa')
    .trim()
    .notEmpty()
    .isLength({ max: 80 })
    .withMessage('El nombre es obligatorio y debe tener máximo 80 caracteres'),
  body('peso_min_kg')
    .isFloat({ min: 0 })
    .withMessage('El peso mínimo no puede ser negativo'),
  body('peso_max_kg')
    .isFloat({ gt: 0 })
    .withMessage('El peso máximo debe ser mayor que cero')
    .custom((value, { req }) => {
      if (Number(value) <= Number(req.body.peso_min_kg)) {
        throw new Error('El peso máximo debe ser mayor que el mínimo');
      }
      return true;
    }),
  body('precio_base')
    .isFloat({ min: 0 })
    .withMessage('El precio base no puede ser negativo'),
  body('precio_kg_extra')
    .isFloat({ min: 0 })
    .withMessage('El precio por kg extra no puede ser negativo'),
  body('activa')
    .optional()
    .isBoolean()
    .withMessage('El campo activa debe ser true o false')
    .toBoolean(),
  validar,
  controller.crear
);

router.put(
  '/:id',
  permitirRoles(ROLES.ADMIN),
  param('id').isInt({ min: 1 }).withMessage('ID de tarifa inválido'),
  body('nombre_tarifa').trim().notEmpty().isLength({ max: 80 }),
  body('peso_min_kg').isFloat({ min: 0 }),
  body('peso_max_kg')
    .isFloat({ gt: 0 })
    .custom((value, { req }) => {
      if (Number(value) <= Number(req.body.peso_min_kg)) {
        throw new Error('El peso máximo debe ser mayor que el mínimo');
      }
      return true;
    }),
  body('precio_base').isFloat({ min: 0 }),
  body('precio_kg_extra').isFloat({ min: 0 }),
  validar,
  controller.actualizar
);

router.patch(
  '/:id/estado',
  permitirRoles(ROLES.ADMIN),
  param('id').isInt({ min: 1 }).withMessage('ID de tarifa inválido'),
  body('activa')
    .isBoolean()
    .withMessage('El campo activa debe ser true o false')
    .toBoolean(),
  validar,
  controller.cambiarEstado
);

module.exports = router;
