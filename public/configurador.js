document.addEventListener('DOMContentLoaded', async function () {
    const form = document.getElementById('form-cotizacion');
    const inputNombre = document.getElementById('nombre');
    const inputCorreo = document.getElementById('correo');
    const inputCantidad = document.getElementById('cantidad');
    const selectEquipo = document.getElementById('equipo-base');
    const checkSsd = document.getElementById('ssd-1tb');
    const totalParcial = document.getElementById('total-parcial');
    const botonSubmit = form ? form.querySelector('button[type="submit"]') : null;

    if (!form || !selectEquipo) return;

    let equipos = [];
    let mejoras = { rams: {}, ssdExtra: 250 };

    const params = new URLSearchParams(window.location.search);
    const equipoInicial = params.get('equipo');

    function setError(id, msg) {
        const el = document.getElementById(id);
        if (el) el.textContent = msg || '';
    }

    function limpiarErrores() {
        ['error-nombre', 'error-correo', 'error-cantidad', 'error-equipo', 'resumen-errores']
            .forEach(function (id) { setError(id, ''); });
    }

    function obtenerRamGb() {
        const marcado = document.querySelector('input[name="ram"]:checked');
        const valor = marcado ? Number(marcado.value) : 16;
        return [16, 32, 64].includes(valor) ? valor : 16;
    }

    function obtenerPrecioRam(ramGb) {
        const rams = mejoras && mejoras.rams;
        if (Array.isArray(rams)) {
            const encontrado = rams.find(function (r) {
                return Number(r.gb ?? r.ramGb ?? r.capacidad) === Number(ramGb);
            });
            return encontrado ? Number(encontrado.precio ?? encontrado.costo ?? 0) : 0;
        }
        if (rams && typeof rams === 'object') {
            return Number(rams[String(ramGb)] ?? rams[ramGb] ?? 0);
        }
        return 0;
    }

    function obtenerPrecioSsd() {
        if (!mejoras || typeof mejoras !== 'object') return 250;
        return Number(
            mejoras.ssdExtra ??
            mejoras.ssd1Tb ??
            mejoras.ssd ??
            250
        );
    }

    function actualizarEstimacion() {
        if (!totalParcial) return;
        const eq = equipos.find(function (item) {
            return String(item.id) === String(selectEquipo.value);
        });
        if (!eq) {
            totalParcial.textContent = dinero(0);
            return;
        }

        const ramGb = obtenerRamGb();
        const costoRam = obtenerPrecioRam(ramGb);
        const ssd = Boolean(checkSsd && checkSsd.checked);
        const costoSsd = ssd ? obtenerPrecioSsd() : 0;
        const cant = Math.min(
            10,
            Math.max(1, parseInt(inputCantidad && inputCantidad.value ? inputCantidad.value : '1', 10) || 1)
        );
        const precioBase = Number(eq.precio ?? eq.precioBase ?? 0);

        totalParcial.textContent = dinero((precioBase + costoRam + costoSsd) * cant);
    }

    try {
        const [resEquipos, resMejoras] = await Promise.all([
            fetch('/api/equipos'),
            fetch('/api/mejoras')
        ]);
        if (!resEquipos.ok || !resMejoras.ok) {
            throw new Error('No se pudo cargar el catálogo o las mejoras.');
        }

        const dataEquipos = await resEquipos.json();
        const dataMejoras = await resMejoras.json();

        equipos = Array.isArray(dataEquipos) ? dataEquipos : (dataEquipos.equipos || []);
        mejoras = dataMejoras && typeof dataMejoras === 'object' ? dataMejoras : { rams: {}, ssdExtra: 250 };

        selectEquipo.innerHTML = '<option value="">-- Selecciona un equipo --</option>';
        equipos.forEach(function (eq) {
            const opt = document.createElement('option');
            opt.value = eq.id;
            const precioBase = Number(eq.precio ?? eq.precioBase ?? 0);
            opt.textContent = eq.nombre + ' - ' + dinero(precioBase);
            if (equipoInicial && String(eq.id) === String(equipoInicial)) {
                opt.selected = true;
            }
            selectEquipo.appendChild(opt);
        });

        actualizarEstimacion();
    } catch (err) {
        setError('resumen-errores', 'No se pudieron cargar los datos desde el servidor.');
    }

    selectEquipo.addEventListener('change', actualizarEstimacion);
    if (checkSsd) checkSsd.addEventListener('change', actualizarEstimacion);
    if (inputCantidad) inputCantidad.addEventListener('input', actualizarEstimacion);
    document.querySelectorAll('input[name="ram"]').forEach(function (radio) {
        radio.addEventListener('change', actualizarEstimacion);
    });

    form.addEventListener('submit', async function (evento) {
        evento.preventDefault();
        limpiarErrores();

        const nombre = inputNombre ? inputNombre.value.trim() : '';
        const correo = inputCorreo ? inputCorreo.value.trim() : '';
        const equipoId = selectEquipo.value;
        const ramGb = obtenerRamGb();
        const cantidad = parseInt(inputCantidad ? inputCantidad.value : '1', 10);

        let valido = true;
        if (!nombre) { setError('error-nombre', 'Ingresa tu nombre.'); valido = false; }
        if (!correo || !correo.includes('@')) { setError('error-correo', 'Ingresa un correo válido.'); valido = false; }
        if (!equipoId) { setError('error-equipo', 'Selecciona un equipo base.'); valido = false; }
        if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 10) {
            setError('error-cantidad', 'La cantidad debe estar entre 1 y 10.');
            valido = false;
        }
        if (!valido) return;

        const payload = {
            nombre: nombre,
            correo: correo,
            equipo: equipoId,
            equipoId: equipoId,
            ram: ramGb,
            ramGb: ramGb,
            ssd: Boolean(checkSsd && checkSsd.checked),
            cantidad: cantidad
        };

        if (botonSubmit) botonSubmit.disabled = true;

        try {
            const resp = await fetch('/api/cotizaciones', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await resp.json().catch(function () { return {}; });
            if (!resp.ok) {
                const detalle = Array.isArray(data.errores) && data.errores.length
                    ? data.errores.join(' ')
                    : (data.mensaje || data.error || 'No se pudo generar la cotización.');
                throw new Error(detalle);
            }

            const id = data.id || (data.cotizacion && data.cotizacion.id);
            if (!id) throw new Error('El servidor no devolvió el ID de cotización.');

            window.location.href = 'resumen.html?id=' + encodeURIComponent(id);
        } catch (err) {
            setError('resumen-errores', err.message || 'Error de conexión al enviar la cotización.');
            if (botonSubmit) botonSubmit.disabled = false;
        }
    });
});