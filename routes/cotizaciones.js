const express = require('express');
const { leerCotizaciones } = require('../lib/almacenamiento');

const router = express.Router();

router.get('/', (req, res) => {
    res.status(200).json(leerCotizaciones());
});

router.get('/:id', (req, res) => {
    const cotizacion = leerCotizaciones().find(item => String(item.id) === req.params.id);
    if (!cotizacion) {
        return res.status(404).json({ mensaje: 'Cotización no encontrada.' });
    }
    res.status(200).json(cotizacion);
});

module.exports = router;
