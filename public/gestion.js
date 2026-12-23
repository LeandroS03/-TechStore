document.addEventListener('DOMContentLoaded', function () {
    const lista = document.getElementById('lista');
    const estado = document.getElementById('estado');
    const form = document.getElementById('form-editar');
    const error = document.getElementById('error-editar');
    const campo = (id) => document.getElementById(id);

    let equipos = [];
    let idEditando = null;

    // Hace la petición y lanza un error con el mensaje del servidor si falla
    async function pedir(url, opciones) {
        let respuesta;
        try {
            respuesta = await fetch(url, opciones);
        } catch (e) {
            throw new Error('No se pudo conectar con el servidor. Verifica que esté encendido.');
        }
        const datos = await respuesta.json().catch(() => ({}));
        if (!respuesta.ok) {
            const detalle = datos.errores ? datos.errores.join(' ') : datos.mensaje;
            throw new Error(detalle || 'Error ' + respuesta.status);
        }
        return datos;
    }

    // textContent evita que los datos del cliente se interpreten como HTML
    function celda(fila, texto) {
        const td = document.createElement('td');
        td.textContent = texto;
        fila.appendChild(td);
        return td;
    }

    function boton(texto, accion) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = texto;
        b.addEventListener('click', accion);
        return b;
    }

    async function cargarLista(aviso) {
        try {
            const cotizaciones = await pedir('/api/cotizaciones');
            lista.replaceChildren();
            cotizaciones.forEach(function (c) {
                const fila = document.createElement('tr');
                const equipo = equipos.find((e) => e.id === c.equipo);
                celda(fila, c.nombre);
                celda(fila, c.correo);
                celda(fila, equipo ? equipo.nombre : c.equipo);
                celda(fila, c.ram + ' GB');
                celda(fila, c.ssd ? 'Sí' : 'No');
                celda(fila, c.cantidad);
                celda(fila, dinero(c.total));
                celda(fila, '').append(
                    boton('Editar', () => editar(c)),
                    boton('Eliminar', () => eliminar(c))
                );
                lista.appendChild(fila);
            });
            estado.textContent = aviso || (cotizaciones.length ? '' : 'No hay cotizaciones guardadas.');
        } catch (e) {
            lista.replaceChildren();
            estado.textContent = e.message;
        }
    }

    function editar(c) {
        idEditando = c.id;
        campo('nombre').value = c.nombre;
        campo('correo').value = c.correo;
        campo('equipo').value = c.equipo;
        campo('ram').value = c.ram;
        campo('ssd').checked = c.ssd;
        campo('cantidad').value = c.cantidad;
        error.textContent = '';
        form.hidden = false;
        campo('nombre').focus();
    }

    function cerrar() {
        idEditando = null;
        form.hidden = true;
    }

    async function eliminar(c) {
        if (!confirm('¿Eliminar la cotización de ' + c.nombre + '?')) return;
        try {
            await pedir('/api/cotizaciones/' + encodeURIComponent(c.id), { method: 'DELETE' });
            if (idEditando === c.id) cerrar();
            await cargarLista('Cotización eliminada.');
        } catch (e) {
            estado.textContent = e.message;
        }
    }

    form.addEventListener('submit', async function (evento) {
        evento.preventDefault();
        const datos = {
            nombre: campo('nombre').value,
            correo: campo('correo').value,
            equipo: campo('equipo').value,
            ram: campo('ram').value,
            ssd: campo('ssd').checked,
            cantidad: Number(campo('cantidad').value)
        };
        try {
            await pedir('/api/cotizaciones/' + encodeURIComponent(idEditando), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            cerrar();
            await cargarLista('Cambios guardados.');
        } catch (e) {
            error.textContent = e.message;
        }
    });

    campo('cancelar').addEventListener('click', cerrar);

    (async function () {
        try {
            equipos = await pedir('/api/equipos');
            equipos.forEach((e) => campo('equipo').add(new Option(e.nombre, e.id)));
        } catch (e) {
            estado.textContent = e.message;
            return;
        }
        await cargarLista();
    })();
});
