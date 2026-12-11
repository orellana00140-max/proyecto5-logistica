// Módulo: Facturas — Responsable: Persona 6
const router = require('express').Router();
const { body, param, query } = require('express-validator');
const controller = require('../controllers/facturas.controller');
const { verificarToken } = require('../middlewares/auth.middleware');
const { permitirRoles, ROLES } = require('../middlewares/roles.middleware');
const validar = require('../middlewares/validar.middleware');

router.use(verificarToken, permitirRoles(ROLES.ADMIN, ROLES.OPERADOR));

const idParam = param('id').isInt({ min: 1 }).withMessage('ID de factura inválido');

router.get(
  '/',
  query('estado_pago').optional({ values: 'falsy' }).isIn(['Pendiente', 'Pagada', 'Anulada'])
    .withMessage('Estado de pago inválido'),
  validar,
  controller.listar
);
router.get('/pendientes', controller.pendientes); // debe ir antes de /:id
router.get('/:id/pdf', idParam, validar, controller.pdf);
router.get('/:id', idParam, validar, controller.obtener);

router.post(
  '/',
  body('id_envio').isInt({ min: 1 }).withMessage('Seleccione un envío').toInt(),
  body('id_cliente_facturar').isInt({ min: 1 }).withMessage('Seleccione el cliente a facturar').toInt(),
  body('metodo_pago').isIn(['Efectivo', 'Tarjeta', 'Transferencia']).withMessage('Método de pago inválido'),
  body('estado_pago').isIn(['Pendiente', 'Pagada']).withMessage('Estado de pago inválido'),
  validar,
  controller.crear
);

// Marcar como pagada o anular (anular: solo administrador)
router.patch(
  '/:id/estado',
  idParam,
  body('estado_pago').isIn(['Pagada', 'Anulada']).withMessage('Estado de pago inválido'),
  validar,
  (req, res, next) => (req.body.estado_pago === 'Anulada'
    ? permitirRoles(ROLES.ADMIN)(req, res, next)
    : next()),
  controller.cambiarEstado
);

module.exports = router;
