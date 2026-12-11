// Módulo: Reportes — Responsable: Persona 6
const router = require('express').Router();
const { query } = require('express-validator');
const controller = require('../controllers/reportes.controller');
const { verificarToken } = require('../middlewares/auth.middleware');
const { permitirRoles, ROLES } = require('../middlewares/roles.middleware');
const validar = require('../middlewares/validar.middleware');

router.use(verificarToken, permitirRoles(ROLES.ADMIN, ROLES.OPERADOR));

// GET /api/reportes/:tipo/exportar?formato=excel|pdf  (mismos filtros)
// GET /api/reportes/:tipo?desde=YYYY-MM-DD&hasta=YYYY-MM-DD&estado=<id>   (tipo: envios | ingresos | sucursales)
const filtros = [
  query('desde').optional({ values: 'falsy' }).isISO8601({ strict: true }).withMessage('Fecha "desde" inválida'),
  query('hasta').optional({ values: 'falsy' }).isISO8601({ strict: true }).withMessage('Fecha "hasta" inválida'),
  validar
];

router.get('/:tipo/exportar', ...filtros, controller.exportarReporte);
router.get('/:tipo', ...filtros, controller.generar);

module.exports = router;
