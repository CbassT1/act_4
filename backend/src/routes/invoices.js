const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const auth = require('../middlewares/authMiddleware');

// Todas estas rutas requieren estar autenticado (usar el token)
router.post('/', auth, invoiceController.crearFactura);
router.get('/', auth, invoiceController.obtenerFacturas);
router.put('/:id', auth, invoiceController.actualizarFactura);
router.delete('/:id', auth, invoiceController.eliminarFactura);
router.patch('/:id/estado', auth, invoiceController.cambiarEstado);

module.exports = router;