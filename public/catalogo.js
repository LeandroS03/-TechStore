document.addEventListener('DOMContentLoaded', async function () {
    const contenedor = document.getElementById('catalogo-equipos');
    const estado = document.getElementById('estado-catalogo');

    if (!contenedor || !estado) return;

    const fichas = {
        'rog-g16': {
            descripcion: 'Potencia extrema para gaming y tareas pesadas. Refrigeración avanzada.',
            specs: [
                ['Procesador', 'Intel Core i7 / i9 (14va Gen)'],
                ['Gráficos', 'NVIDIA RTX 5080 / 5070']
            ],
            alto: 163
        },
        'legion-5': {
            descripcion: 'Equilibrio perfecto entre rendimiento térmico y diseño elegante.',
            specs: [
                ['Procesador', 'AMD Ryzen 7 / Intel Core i7'],
                ['Gráficos', 'NVIDIA RTX 5060']
            ],
            alto: 145
        },
        'aero-x16': {
            descripcion: 'Pantalla OLED de alta precisión, ideal para creadores de contenido y desarrolladores.',
            specs: [
                ['Procesador', 'Intel Core i7 (14va Gen)'],
                ['Gráficos', 'NVIDIA RTX 5060']
            ],
            alto: 197
        }
    };

    estado.textContent = 'Cargando catálogo desde el servidor...';

    try {
        const respuesta = await fetch('/api/equipos');
        if (!respuesta.ok) {
            throw new Error('No se pudo cargar el catálogo (HTTP ' + respuesta.status + ').');
        }

        const equipos = await respuesta.json();
        const destacados = Array.isArray(equipos)
            ? equipos.filter(function (eq) { return eq && eq.destacado; })
            : [];

        const lista = destacados.length > 0 ? destacados : (Array.isArray(equipos) ? equipos : []);

        if (lista.length === 0) {
            contenedor.innerHTML = '';
            estado.textContent = 'No hay equipos disponibles en el catálogo.';
            return;
        }

        const fragmento = document.createDocumentFragment();

        lista.forEach(function (equipo) {
            const articulo = document.createElement('article');
            articulo.className = 'tarjeta';

            const titulo = document.createElement('h3');
            titulo.textContent = equipo.nombre;
            articulo.appendChild(titulo);

            if (equipo.imagen) {
                const img = document.createElement('img');
                img.src = equipo.imagen;
                img.alt = 'Imagen de ' + equipo.nombre;
                img.width = 250;
                img.height = fichas[equipo.id] ? fichas[equipo.id].alto : 163;
                articulo.appendChild(img);
            }

            const infoExtra = fichas[equipo.id];
            if (infoExtra) {
                const desc = document.createElement('p');
                desc.textContent = infoExtra.descripcion;
                articulo.appendChild(desc);
            }

            const ul = document.createElement('ul');

            if (infoExtra && Array.isArray(infoExtra.specs)) {
                infoExtra.specs.forEach(function (par) {
                    const li = document.createElement('li');
                    const strong = document.createElement('strong');
                    strong.textContent = par[0] + ': ';
                    li.appendChild(strong);
                    li.appendChild(document.createTextNode(par[1]));
                    ul.appendChild(li);
                });
            }

            const liPrecio = document.createElement('li');
            const strongPrecio = document.createElement('strong');
            strongPrecio.textContent = 'Precio base: ';
            liPrecio.appendChild(strongPrecio);
            liPrecio.appendChild(document.createTextNode(dinero(equipo.precio)));
            ul.appendChild(liPrecio);
            articulo.appendChild(ul);

            const enlace = document.createElement('a');
            enlace.className = 'boton';
            enlace.href = 'configurador.html?equipo=' + encodeURIComponent(equipo.id);
            enlace.textContent = 'Configurar este equipo';
            articulo.appendChild(enlace);

            fragmento.appendChild(articulo);
        });

        contenedor.innerHTML = '';
        contenedor.appendChild(fragmento);
        estado.textContent = '';
    } catch (error) {
        contenedor.innerHTML = '';
        estado.textContent = 'No se pudo cargar el catálogo desde el servidor. Verifica que TechStore esté encendido.';
    }
});