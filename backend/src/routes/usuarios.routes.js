const router = require('express').Router();
const { body, param } = require('express-validator');
const controller = require('../controllers/usuarios.controller');
const { verificarToken } = require('../middlewares/auth.middleware');
const { permitirRoles, ROLES } = require('../middlewares/roles.middleware');
const validar = require('../middlewares/validar.middleware');

// Todo este módulo es solo para Administrador
router.use(verificarToken, permitirRoles(ROLES.ADMIN));

const idValido = param('id').isInt({ min: 1 }).withMessage('ID inválido');
const camposUsuario = [
  body('nombre_completo').trim().isLength({ min: 3, max: 120 }).withMessage('Nombre de 3 a 120 caracteres'),
  body('correo').trim().isEmail().withMessage('Correo inválido'),
  body('id_rol').isInt({ min: 1 }).withMessage('Rol inválido'),
  body('telefono').optional({ values: 'falsy' }).trim().isLength({ max: 25 }).withMessage('Teléfono muy largo')
];

router.get('/', controller.listar);
router.get('/:id', idValido, validar, controller.obtener);

router.post('/',
  ...camposUsuario,
  body('password').isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres'),
  validar,
  controller.crear
);

router.put('/:id', idValido, ...camposUsuario, validar, controller.actualizar);

router.patch('/:id/estado', idValido,
  body('activo').isBoolean().withMessage('"activo" debe ser true o false').toBoolean(),
  validar,
  controller.cambiarEstado
);

router.patch('/:id/password', idValido,
  body('password').isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres'),
  validar,
  controller.restablecerPassword
);

module.exports = router;
