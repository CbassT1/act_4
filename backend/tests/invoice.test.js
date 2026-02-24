const request = require('supertest');
const express = require('express');
const invoiceController = require('../src/controllers/invoiceController');

// 1. Mock Manual: Reemplazamos el modelo Invoice por completo desde el inicio
jest.mock('../src/models/Invoice', () => {
    // Esta funcion intercepta "new Invoice(req.body)"
    const mockConstructor = function(datos) {
        Object.assign(this, datos); // Copia los datos para que no de 'undefined'
        this.save = jest.fn().mockResolvedValue(this);
    };
    // Interceptamos la funcion de busqueda para la prueba 2
    mockConstructor.find = jest.fn();
    return mockConstructor;
});

// Importamos el modelo DESPUES de haberlo mockeado
const Invoice = require('../src/models/Invoice');

const app = express();
app.use(express.json());

// Middleware falso de autenticacion
app.use((req, res, next) => {
    req.user = { id: 'usuario_falso_123' };
    next();
});

app.post('/api/invoices', invoiceController.crearFactura);
app.get('/api/invoices', invoiceController.obtenerFacturas);

describe('Pruebas Unitarias - Controlador de Facturas', () => {

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('1. Debe crear una nueva factura exitosamente', async () => {
        const mockFactura = {
            rfcCliente: 'XAXX010101000',
            monto: 1500,
            cantidad: 2,
            tipo: 'Servicio',
            descripcion: 'Mantenimiento de servidores'
        };

        const res = await request(app)
            .post('/api/invoices')
            .send(mockFactura);

        expect(res.statusCode).toEqual(200);
        expect(res.body.rfcCliente).toEqual('XAXX010101000');
        expect(res.body.monto).toBe(1500);
    });

    it('2. Debe obtener el listado de facturas', async () => {
        const mockListaFacturas = [
            { rfcCliente: 'ABC123456', monto: 1000, estado: 'Borrador' }
        ];

        Invoice.find.mockReturnValue({
            sort: jest.fn().mockResolvedValue(mockListaFacturas)
        });

        const res = await request(app).get('/api/invoices');

        expect(res.statusCode).toEqual(200);
        expect(res.body.length).toBe(1);
        expect(res.body[0].estado).toBe('Borrador');
    });
});
