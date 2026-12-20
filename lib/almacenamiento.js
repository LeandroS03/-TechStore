const fs = require('node:fs');
const path = require('node:path');

const archivo = path.join(__dirname, '..', 'data', 'cotizaciones.json');

function leerCotizaciones() {
    try {
        const datos = JSON.parse(fs.readFileSync(archivo, 'utf8'));
        if (!Array.isArray(datos)) throw new Error('El archivo de cotizaciones no contiene un arreglo.');
        return datos;
    } catch (error) {
        if (error.code === 'ENOENT') return [];
        throw error;
    }
}

function guardarCotizaciones(cotizaciones) {
    if (!Array.isArray(cotizaciones)) throw new TypeError('Se requiere un arreglo de cotizaciones.');
    const temporal = archivo + '.tmp';
    fs.writeFileSync(temporal, JSON.stringify(cotizaciones, null, 2) + '\n', 'utf8');
    fs.renameSync(temporal, archivo);
}

module.exports = { leerCotizaciones, guardarCotizaciones };
