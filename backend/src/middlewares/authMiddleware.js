const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    const token = req.header('x-auth-token');

    if (!token) {
        return res.status(401).json({ mensaje: 'No hay token, permiso no valido' });
    }

    try {
        const cifrado = jwt.verify(token, process.env.JWT_SECRET);
        req.user = cifrado.user;
        next();
    } catch (error) {
        res.status(401).json({ mensaje: 'Token no valido' });
    }
};