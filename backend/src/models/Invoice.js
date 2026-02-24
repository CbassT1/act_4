const mongoose = require('mongoose');

const InvoiceSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    rfcCliente: {
        type: String,
        required: true
    },
    monto: {
        type: Number,
        required: true
    },
    cantidad: {
        type: Number,
        required: true
    },
    tipo: {
        type: String,
        enum: ['Producto', 'Servicio'],
        required: true
    },
    descripcion: {
        type: String,
        required: true
    },
    estado: {
        type: String,
        enum: ['Borrador', 'Emitida', 'Cancelada'],
        default: 'Borrador'
    },
    fecha: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Invoice', InvoiceSchema);