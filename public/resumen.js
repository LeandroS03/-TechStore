document.addEventListener('DOMContentLoaded', async function () {
    const sinCotizacion = document.getElementById('sin-cotizacion');
    const conCotizacion = document.getElementById('con-cotizacion');
    const btnBorrar = document.getElementById('btn-borrar');

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    function mostrarVacio(mensaje) {
        if (conCotizacion) conCotizacion.hidden = true;
        if (sinCotizacion) {
            const p = sinCotizacion.querySelector('p');
            if (p && mensaje) p.textContent = mensaje;
            sinCotizacion.hidden = false;
        }
    }

    if (btnBorrar) {
        btnBorrar.addEventListener('click', function () {
            window.location.href = 'configurador.html';
        });
    }

    if (!id) {
        mostrarVacio('Todavía no has generado una cotización.');
        return;
    }

    try {
        const [respCot, respEquipos] = await Promise.all([
            fetch('/api/cotizaciones/' + encodeURIComponent(id)),
            fetch('/api/equipos').catch(function () { return null; })
        ]);

        const data = await respCot.json().catch(function () { return {}; });
        if (!respCot.ok) {
            throw new Error(data.error || data.mensaje || 'No se encontró la cotización solicitada.');
        }

        let equipos = [];
        if (respEquipos && respEquipos.ok) {
            const dataEquipos = await respEquipos.json().catch(function () { return []; });
            equipos = Array.isArray(dataEquipos) ? dataEquipos : (dataEquipos.equipos || []);
        }

        const c = data.cotizacion || data;
        const m = c.montos || c.totales || c.calculo || data.montos || {};

        const setTexto = function (elId, texto) {
            const el = document.getElementById(elId);
            if (el) el.textContent = texto;
        };

        const equipoId = typeof c.equipo === 'string' ? c.equipo : (c.equipo && c.equipo.id) || c.equipoId || '';
        const eqEncontrado = equipos.find(function (item) {
            return String(item.id) === String(equipoId);
        });

        const equipoNombre =
            c.equipoNombre ||
            (c.equipo && (c.equipo.nombre || c.equipo.titulo)) ||
            (eqEncontrado && eqEncontrado.nombre) ||
            equipoId ||
            '-';

        const ramGb = c.ramGb ?? c.ram ?? 16;
        const ssdActiva = Boolean(c.ssd ?? c.ssd1Tb ?? c.ssdExtra);

        const base = Number(c.base ?? m.base ?? c.precioBase ?? m.precioBase ?? 0);
        const extras = Number(c.extras ?? m.extras ?? c.mejoras ?? m.mejoras ?? m.totalExtras ?? 0);
        const cantidad = Number(c.cantidad ?? m.cantidad ?? 1);
        const unitario = Number(c.unitario ?? m.unitario ?? c.precioUnitario ?? m.precioUnitario ?? (base + extras));
        const total = Number(c.total ?? m.total ?? c.totalEstimado ?? m.totalEstimado ?? (unitario * cantidad));

        setTexto('r-cliente', c.cliente || c.nombre || '-');
        setTexto('r-correo', c.correo || '-');
        setTexto('r-equipo', equipoNombre);
        setTexto('r-base', dinero(base));
        setTexto('r-ram', ramGb + ' GB');
        setTexto('r-ssd', ssdActiva ? 'Sí (1 TB NVMe)' : 'No');
        setTexto('r-extras', dinero(extras));
        setTexto('r-unitario', dinero(unitario));
        setTexto('r-cantidad', String(cantidad));
        setTexto('r-total', dinero(total));

        if (sinCotizacion) sinCotizacion.hidden = true;
        if (conCotizacion) conCotizacion.hidden = false;
    } catch (err) {
        mostrarVacio(err.message || 'No se pudo cargar la cotización desde el servidor.');
    }
});