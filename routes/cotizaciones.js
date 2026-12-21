const express = require('express');
const crypto = require('node:crypto');
const { leerCotizaciones, guardarCotizaciones } = require('../lib/almacenamiento');
const { rams, buscarEquipo, calcular } = require('../lib/catalogo');

const router = express.Router();

function validarCotizacion(datos) {
    const errores = [];

    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return { valido: false, errores: ['El cuerpo debe ser un objeto JSON válido.'] };
    }

    const nombre = typeof datos.nombre === 'string' ? datos.nombre.trim() : '';
    if (!nombre) {
        errores.push('El nombre es obligatorio.');
    }

    const correo = typeof datos.correo === 'string' ? datos.correo.trim() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        errores.push('El correo electrónico debe tener un formato válido.');
    }

    const equipo = typeof datos.equipo === 'string' ? datos.equipo.trim() : '';
    if (!equipo || !buscarEquipo(equipo)) {
        errores.push('El equipo seleccionado no existe en el catálogo.');
    }

    const ram = typeof datos.ram === 'string' || typeof datos.ram === 'number'
        ? String(datos.ram).trim()
        : '';
    if (!Object.hasOwn(rams, ram)) {
        errores.push('La memoria RAM debe ser 16, 32 o 64 GB.');
    }

    if (typeof datos.ssd !== 'boolean') {
        errores.push('El campo ssd debe ser un valor booleano (true o false).');
    }

    if (
        typeof datos.cantidad !== 'number' ||
        !Number.isInteger(datos.cantidad) ||
        datos.cantidad < 1 ||
        datos.cantidad > 10
    ) {
        errores.push('La cantidad debe ser un número entero entre 1 y 10.');
    }

    if (errores.length > 0) {
        return { valido: false, errores };
    }

    return {
        valido: true,
        datosLimpios: {
            nombre,
            correo,
            equipo,
            ram,
            ssd: datos.ssd,
            cantidad: datos.cantidad
        }
    };
}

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

router.post('/', (req, res) => {
    const resultado = validarCotizacion(req.body);
    if (!resultado.valido) {
        return res.status(400).json({
            mensaje: 'Datos de cotización inválidos.',
            errores: resultado.errores
        });
    }

    const { nombre, correo, equipo, ram, ssd, cantidad } = resultado.datosLimpios;
    const precios = calcular(equipo, ram, ssd, cantidad);

    const nuevaCotizacion = {
        id: crypto.randomUUID(),
        nombre,
        correo,
        equipo,
        ram,
        ssd,
        cantidad,
        ...precios
    };

    const cotizaciones = leerCotizaciones();
    cotizaciones.push(nuevaCotizacion);
    guardarCotizaciones(cotizaciones);

    res.status(201).json(nuevaCotizacion);
});

router.put('/:id', (req, res) => {
    const cotizaciones = leerCotizaciones();
    const indice = cotizaciones.findIndex(item => String(item.id) === req.params.id);

    if (indice === -1) {
        return res.status(404).json({ mensaje: 'Cotización no encontrada.' });
    }

    const resultado = validarCotizacion(req.body);
    if (!resultado.valido) {
        return res.status(400).json({
            mensaje: 'Datos de cotización inválidos.',
            errores: resultado.errores
        });
    }

    const { nombre, correo, equipo, ram, ssd, cantidad } = resultado.datosLimpios;
    const precios = calcular(equipo, ram, ssd, cantidad);

    const cotizacionActualizada = {
        id: cotizaciones[indice].id,
        nombre,
        correo,
        equipo,
        ram,
        ssd,
        cantidad,
        ...precios
    };

    cotizaciones[indice] = cotizacionActualizada;
    guardarCotizaciones(cotizaciones);

    res.status(200).json(cotizacionActualizada);
});

router.delete('/:id', (req, res) => {
    const cotizaciones = leerCotizaciones();
    const indice = cotizaciones.findIndex(item => String(item.id) === req.params.id);

    if (indice === -1) {
        return res.status(404).json({ mensaje: 'Cotización no encontrada.' });
    }

    const [eliminada] = cotizaciones.splice(indice, 1);
    guardarCotizaciones(cotizaciones);

    res.status(200).json({
        mensaje: 'Cotización eliminada correctamente.',
        cotizacion: eliminada
    });
});

module.exports = router;