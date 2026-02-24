const Invoice = require('../models/Invoice');

exports.crearFactura = async (req, res) => {
    try {
        const nuevaFactura = new Invoice(req.body);
        nuevaFactura.user = req.user.id;
        await nuevaFactura.save();
        res.json(nuevaFactura);
    } catch (error) {
        res.status(500).send('Error al crear la factura');
    }
};

exports.obtenerFacturas = async (req, res) => {
    try {
        const facturas = await Invoice.find({ user: req.user.id }).sort({ fecha: -1 });
        res.json(facturas);
    } catch (error) {
        res.status(500).send('Error al obtener facturas');
    }
};

exports.actualizarFactura = async (req, res) => {
    try {
        const { rfcCliente, monto, cantidad, tipo, descripcion } = req.body;
        let factura = await Invoice.findById(req.params.id);

        if (!factura) return res.status(404).json({ mensaje: 'Factura no encontrada' });

        if (factura.estado !== 'Borrador') {
            return res.status(400).json({ mensaje: 'No se puede editar una factura ya emitida o cancelada' });
        }

        factura.rfcCliente = rfcCliente || factura.rfcCliente;
        factura.monto = monto || factura.monto;
        factura.cantidad = cantidad || factura.cantidad;
        factura.tipo = tipo || factura.tipo;
        factura.descripcion = descripcion || factura.descripcion;

        await factura.save();
        res.json(factura);
    } catch (error) {
        res.status(500).send('Error al actualizar la factura');
    }
};

exports.eliminarFactura = async (req, res) => {
    try {
        const factura = await Invoice.findById(req.params.id);
        if (!factura) return res.status(404).json({ mensaje: 'Factura no encontrada' });

        if (factura.estado !== 'Borrador') {
            return res.status(400).json({ mensaje: 'Solo se pueden eliminar borradores' });
        }
        await Invoice.findByIdAndDelete(req.params.id);
        res.json({ mensaje: 'Factura eliminada' });
    } catch (error) {
        res.status(500).send('Error al eliminar');
    }
};

exports.cambiarEstado = async (req, res) => {
    try {
        const { nuevoEstado } = req.body;
        const factura = await Invoice.findByIdAndUpdate(
            req.params.id,
            { estado: nuevoEstado },
            { new: true }
        );
        res.json(factura);
    } catch (error) {
        res.status(500).send('Error al cambiar estado');
    }
};