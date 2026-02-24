const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Ruta para registrarse: /api/auth/register
router.post('/register', authController.registrarUsuario);

// Ruta para iniciar sesión: /api/auth/login
router.post('/login', authController.autenticarUsuario);

module.exports = router;