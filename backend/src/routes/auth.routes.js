const router = require('express').Router();
const { body } = require('express-validator');
const controller = require('../controllers/auth.controller');
const { verificarToken } = require('../middlewares/auth.middleware');
const validar = require('../middlewares/validar.middleware');

router.post('/login',
  body('correo').trim().isEmail().withMessage('Correo inválido'),
  body('password').notEmpty().withMessage('La contraseña es obligatoria'),
  validar,
  controller.login
);

router.get('/perfil', verificarToken, controller.perfil);

router.put('/password', verificarToken,
  body('actual').notEmpty().withMessage('Ingrese la contraseña actual'),
  body('nueva').isLength({ min: 8 }).withMessage('La nueva contraseña debe tener al menos 8 caracteres'),
  validar,
  controller.cambiarPassword
);

module.exports = router;
