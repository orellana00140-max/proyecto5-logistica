// Módulo: Dashboard — Responsable: Persona 6
const router = require('express').Router();
const controller = require('../controllers/dashboard.controller');
const { verificarToken } = require('../middlewares/auth.middleware');
const { permitirRoles, ROLES } = require('../middlewares/roles.middleware');

router.get('/', verificarToken, permitirRoles(ROLES.ADMIN, ROLES.OPERADOR), controller.resumen);

module.exports = router;
