// Módulo: Sucursales — Responsable: Persona 2
// Conectado en routes/index.js como /api/sucursales
const router = require('express').Router();
const { body, param } = require('express-validator');
const { verificarToken } = require('../middlewares/auth.middleware');
const { permitirRoles, ROLES } = require('../middlewares/roles.middleware');
const validar = require('../middlewares/validar.middleware');
const controller = require('../controllers/sucursales.controller');

const soloAdmin = permitirRoles(ROLES.ADMIN);
const idValido = param('id').isInt({ min: 1 }).withMessage('ID inválido');

const DEPARTAMENTOS = [
  'Atlántida', 'Choluteca', 'Colón', 'Comayagua', 'Copán', 'Cortés', 'El Paraíso',
  'Francisco Morazán', 'Gracias a Dios', 'Intibucá', 'Islas de la Bahía', 'La Paz',
  'Lempira', 'Ocotepeque', 'Olancho', 'Santa Bárbara', 'Valle', 'Yoro'
];

const camposSucursal = [
  body('codigo_sucursal').trim().matches(/^[A-Za-z0-9-]{3,20}$/)
    .withMessage('Código de 3 a 20 caracteres (letras, números y guiones), ej. SUC-LCE'),
  body('nombre').trim().isLength({ min: 3, max: 100 }).withMessage('Nombre de 3 a 100 caracteres'),
  body('ciudad').trim().isLength({ min: 2, max: 80 }).withMessage('Ciudad de 2 a 80 caracteres'),
  body('departamento').isIn(DEPARTAMENTOS).withMessage('Departamento inválido'),
  body('direccion').trim().isLength({ min: 5, max: 300 }).withMessage('Dirección de 5 a 300 caracteres'),
  body('telefono').optional({ values: 'falsy' }).trim().matches(/^[0-9+\-\s()]{7,25}$/).withMessage('Teléfono inválido')
];

// Consultar: Administrador y Operador (Envíos necesita el listado de sucursales)
router.get('/', verificarToken, permitirRoles(ROLES.ADMIN, ROLES.OPERADOR), controller.listar);
router.get('/:id', verificarToken, permitirRoles(ROLES.ADMIN, ROLES.OPERADOR), idValido, validar, controller.obtener);

// Crear, editar y activar/desactivar: solo Administrador
router.post('/', verificarToken, soloAdmin, ...camposSucursal, validar, controller.crear);
router.put('/:id', verificarToken, soloAdmin, idValido, ...camposSucursal, validar, controller.actualizar);
router.patch('/:id/estado', verificarToken, soloAdmin, idValido,
  body('activa').isBoolean().withMessage('"activa" debe ser true o false').toBoolean(),
  validar,
  controller.cambiarEstado
);

module.exports = router;
