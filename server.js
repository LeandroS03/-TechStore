const express = require('express');
const path = require('node:path');
const cotizaciones = require('./routes/cotizaciones');
const { equipos, rams, precioSsd } = require('./lib/catalogo');

const app = express();
const puerto = process.env.PORT || 3000;

app.use(express.json());
app.get('/api/equipos', (req, res) => res.status(200).json(equipos));
app.get('/api/mejoras', (req, res) => res.status(200).json({ rams, precioSsd }));
app.use('/api/cotizaciones', cotizaciones);
app.use('/api', (req, res) => {
    res.status(404).json({ mensaje: 'Ruta no encontrada.' });
});

app.use(express.static(path.join(__dirname, 'public')));

app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ mensaje: 'El cuerpo debe contener JSON válido.' });
    }
    if (err.status === 413) {
        return res.status(413).json({ mensaje: 'La solicitud es demasiado grande.' });
    }
    console.error(err.message);
    res.status(500).json({ mensaje: 'Error interno del servidor.' });
});

if (require.main === module) {
    app.listen(puerto, '127.0.0.1', () => {
        console.log('TechStore disponible en http://127.0.0.1:' + puerto);
    });
}

module.exports = app;
