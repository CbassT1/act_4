const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./src/config/db');

const app = express();

// Conectar a la base de datos
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());

// Definir Rutas
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/invoices', require('./src/routes/invoices'));

// Ruta de prueba
app.get('/api/status', (req, res) => {
    res.json({ mensaje: 'Servidor de facturas funcionando correctamente' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});