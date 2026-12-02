const router = require('express').Router();
const controller = require('../controllers/bitacora.controller');
const { verificarToken } = require('../middlewares/auth.middleware');
const { permitirRoles, ROLES } = require('../middlewares/roles.middleware');

router.get('/', verificarToken, permitirRoles(ROLES.ADMIN), controller.listar);

module.exports = router;
