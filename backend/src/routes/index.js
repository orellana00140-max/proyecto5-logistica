const router = require('express').Router();

// Todos los módulos ya están conectados aquí. NADIE necesita editar este archivo:
// cada persona trabaja dentro de su propio archivo routes/<modulo>.routes.js
router.use('/auth', require('./auth.routes'));
router.use('/usuarios', require('./usuarios.routes'));
router.use('/roles', require('./roles.routes'));
router.use('/bitacora', require('./bitacora.routes'));
router.use('/clientes', require('./clientes.routes'));
router.use('/sucursales', require('./sucursales.routes'));
router.use('/paquetes', require('./paquetes.routes'));
router.use('/tarifas', require('./tarifas.routes'));
router.use('/envios', require('./envios.routes'));
router.use('/tracking', require('./tracking.routes'));
router.use('/facturas', require('./facturas.routes'));
router.use('/dashboard', require('./dashboard.routes'));
router.use('/reportes', require('./reportes.routes'));

module.exports = router;
