const equipos = require('../data/equipos.json');

const rams = { '16': 0, '32': 400, '64': 800 };
const precioSsd = 250;

function buscarEquipo(id) {
    return equipos.find(equipo => equipo.id === id);
}

function calcular(idEquipo, ram, ssd, cantidad) {
    const equipo = buscarEquipo(idEquipo);
    if (!equipo || !Object.hasOwn(rams, ram)) {
        throw new Error('Equipo o memoria RAM inválidos.');
    }
    const base = equipo.precio;
    const extras = rams[ram] + (ssd ? precioSsd : 0);
    const unitario = base + extras;
    return { base, extras, unitario, total: unitario * cantidad };
}

module.exports = { equipos, rams, precioSsd, buscarEquipo, calcular };
