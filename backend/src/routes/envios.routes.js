// Módulo: Envíos — Responsable: Persona 4
const router = require('express').Router();
const { body, param } = require('express-validator');
const controller = require('../controllers/envios.controller');
const { verificarToken } = require('../middlewares/auth.middleware');
const { permitirRoles, ROLES } = require('../middlewares/roles.middleware');
const validar = require('../middlewares/validar.middleware');

router.use(verificarToken, permitirRoles(ROLES.ADMIN, ROLES.OPERADOR));

const idRequerido = (campo, nombre) =>
  body(campo).isInt({ min: 1 }).withMessage(`Seleccione ${nombre}`).toInt();

const camposEnvio = [
  idRequerido('id_remitente', 'el remitente'),
  idRequerido('id_destinatario', 'el destinatario'),
  idRequerido('id_paquete', 'el paquete'),
  idRequerido('id_sucursal_origen', 'la sucursal de origen'),
  idRequerido('id_sucursal_destino', 'la sucursal de destino'),
  body('direccion_entrega')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('La dirección de entrega debe tener entre 5 y 500 caracteres'),
  body('fecha_estimada_entrega')
    .optional({ values: 'falsy' })
    .isISO8601({ strict: true })
    .withMessage('Fecha estimada inválida')
];

router.get('/', controller.listar);
router.get('/catalogos', controller.catalogos); // debe ir antes de /:id
router.get('/:id', param('id').isInt({ min: 1 }).withMessage('ID de envío inválido'), validar, controller.obtener);
router.post('/', ...camposEnvio, validar, controller.crear);

module.exports = router;
