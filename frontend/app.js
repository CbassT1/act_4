const API_URL = 'http://localhost:3000/api';
let isLogin = true;
let editMode = false;
let editId = null;

// --- Manejo de Autenticación ---
const authForm = document.getElementById('auth-form');
const toggleAuth = document.getElementById('toggle-auth');

const textareaDescripcion = document.getElementById('descripcion');
if (textareaDescripcion) {
    textareaDescripcion.addEventListener('input', function() {
        this.style.height = 'auto'; // Resetea la altura
        this.style.height = (this.scrollHeight) + 'px'; // Crece según el contenido
    });
}

if (authForm) {
    toggleAuth.addEventListener('click', (e) => {
        e.preventDefault();
        isLogin = !isLogin;
        document.getElementById('auth-title').innerText = isLogin ? 'Iniciar Sesion' : 'Registrarse';
        document.getElementById('auth-button').innerText = isLogin ? 'Entrar' : 'Crear Cuenta';
        toggleAuth.innerText = isLogin ? '¿No tienes cuenta? Registrate aqui' : '¿Ya tienes cuenta? Inicia sesion';
    });

    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const endpoint = isLogin ? '/auth/login' : '/auth/register';

        try {
            const response = await fetch(API_URL + endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('token', data.token);
                window.location.href = 'dashboard.html';
            } else {
                alert(data.mensaje || 'Error en la operacion');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    });
}

// --- Manejo de Facturas (Dashboard) ---
const invoiceForm = document.getElementById('invoice-form');
const tableBody = document.getElementById('invoices-table-body');

if (window.location.pathname.includes('dashboard.html')) {
    if (!localStorage.getItem('token')) {
        window.location.href = 'index.html';
    }
    loadInvoices();
}

async function loadInvoices() {
    try {
        const response = await fetch(API_URL + '/invoices', {
            headers: { 'x-auth-token': localStorage.getItem('token') }
        });
        const facturas = await response.json();
        renderTable(facturas);
    } catch (error) {
        console.error('Error al cargar facturas:', error);
    }
}

function renderTable(facturas) {
    tableBody.innerHTML = '';
    facturas.forEach(f => {
        const row = document.createElement('tr');
        let acciones = '';
        if (f.estado === 'Borrador') {
            acciones = `
                <button class="btn-emit" onclick="updateStatus('${f._id}', 'Emitida')">Emitir</button>
                <button class="btn-edit" onclick="editInvoice('${f._id}')">Editar</button>
                <button class="btn-delete" onclick="deleteInvoice('${f._id}')">Eliminar</button>
            `;
        } else if (f.estado === 'Emitida') {
            acciones = `<button class="btn-cancel" onclick="updateStatus('${f._id}', 'Cancelada')">Cancelar</button>`;
        } else {
            acciones = `<span>Sin acciones</span>`;
        }

        row.innerHTML = `
            <td>${f.rfcCliente}</td>
            <td>$${f.monto}</td>
            <td>${f.tipo}</td>
            <td>${f.descripcion}</td>
            <td><strong>${f.estado}</strong></td>
            <td><div style="display: flex; gap: 5px;">${acciones}</div></td>
        `;
        tableBody.appendChild(row);
    });
}

if (invoiceForm) {
    invoiceForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = {
            rfcCliente: document.getElementById('rfc').value,
            monto: document.getElementById('monto').value,
            cantidad: document.getElementById('cantidad').value,
            tipo: document.getElementById('tipo').value,
            descripcion: document.getElementById('descripcion').value
        };

        const method = editMode ? 'PUT' : 'POST';
        const url = editMode ? `${API_URL}/invoices/${editId}` : `${API_URL}/invoices`;

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': localStorage.getItem('token')
            },
            body: JSON.stringify(body)
        });

        if (response.ok) {
            invoiceForm.reset();
            cancelEdit();
            loadInvoices();
        }
    });
}

async function editInvoice(id) {
    const response = await fetch(`${API_URL}/invoices`, {
        headers: { 'x-auth-token': localStorage.getItem('token') }
    });
    const facturas = await response.json();
    const f = facturas.find(item => item._id === id);

    if (f) {
        document.getElementById('rfc').value = f.rfcCliente;
        document.getElementById('monto').value = f.monto;
        document.getElementById('cantidad').value = f.cantidad;
        document.getElementById('tipo').value = f.tipo;
        document.getElementById('descripcion').value = f.descripcion;

        editMode = true;
        editId = id;
        const btn = document.querySelector('#invoice-form button');
        btn.innerText = 'Actualizar Factura';
        btn.style.backgroundColor = '#ffc107';
        btn.style.color = 'black';
        window.scrollTo(0, 0);
    }
}

function cancelEdit() {
    editMode = false;
    editId = null;
    const btn = document.querySelector('#invoice-form button');
    btn.innerText = 'Guardar como Borrador';
    btn.style.backgroundColor = '#28a745';
    btn.style.color = 'white';
}

async function updateStatus(id, nuevoEstado) {
    await fetch(`${API_URL}/invoices/${id}/estado`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'x-auth-token': localStorage.getItem('token')
        },
        body: JSON.stringify({ nuevoEstado })
    });
    loadInvoices();
}

async function deleteInvoice(id) {
    if (confirm('¿Seguro que deseas eliminar este borrador?')) {
        await fetch(`${API_URL}/invoices/${id}`, {
            method: 'DELETE',
            headers: { 'x-auth-token': localStorage.getItem('token') }
        });
        loadInvoices();
    }
}

function logout() {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}