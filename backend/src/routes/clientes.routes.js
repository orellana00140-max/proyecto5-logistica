// Módulo: Clientes — Responsable: Persona 2
// Conectado en routes/index.js como /api/clientes
const router = require('express').Router();
const { body, param } = require('express-validator');
const { verificarToken } = require('../middlewares/auth.middleware');
const { permitirRoles, ROLES } = require('../middlewares/roles.middleware');
const validar = require('../middlewares/validar.middleware');
const controller = require('../controllers/clientes.controller');

// Administrador y Operador gestionan clientes
router.use(verificarToken, permitirRoles(ROLES.ADMIN, ROLES.OPERADOR));

const idValido = param('id').isInt({ min: 1 }).withMessage('ID inválido');
const TIPOS_DOCUMENTO = ['DNI', 'RTN', 'Pasaporte'];

const camposCliente = [
  body('tipo_documento').isIn(TIPOS_DOCUMENTO).withMessage('Tipo de documento inválido (DNI, RTN o Pasaporte)'),
  body('numero_documento').trim().isLength({ min: 5, max: 30 }).withMessage('Documento de 5 a 30 caracteres')
    .matches(/^[A-Za-z0-9-]+$/).withMessage('El documento solo admite letras, números y guiones'),
  body('nombre_completo').trim().isLength({ min: 3, max: 120 }).withMessage('Nombre de 3 a 120 caracteres'),
  body('telefono').trim().matches(/^[0-9+\-\s()]{7,25}$/).withMessage('Teléfono inválido (7 a 25 dígitos)'),
  body('correo').optional({ values: 'falsy' }).trim().isEmail().withMessage('Correo inválido')
    .isLength({ max: 120 }).withMessage('Correo muy largo'),
  body('direccion').trim().isLength({ min: 5, max: 300 }).withMessage('Dirección de 5 a 300 caracteres'),
  body('ciudad').trim().isLength({ min: 2, max: 80 }).withMessage('Ciudad de 2 a 80 caracteres')
];

router.get('/', controller.listar);
router.get('/:id', idValido, validar, controller.obtener);
router.post('/', ...camposCliente, validar, controller.crear);
router.put('/:id', idValido, ...camposCliente, validar, controller.actualizar);
router.patch('/:id/estado', idValido,
  body('activo').isBoolean().withMessage('"activo" debe ser true o false').toBoolean(),
  validar,
  controller.cambiarEstado
);

module.exports = router;
