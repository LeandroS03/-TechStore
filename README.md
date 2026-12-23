# TechStore | Simulador de Hardware

Proyecto de Desarrollo Basado en Plataformas. Permite ver equipos de cómputo, elegir mejoras de RAM y SSD, generar cotizaciones y administrarlas. El servidor está hecho con Node.js y Express.

## Requisitos

- Node.js 18 o superior
- Git

## Instalación y ejecución

```bash
git clone https://github.com/LeandroS03/-TechStore.git TechStore
cd TechStore
npm install
npm start
```

Luego abrir http://127.0.0.1:3000 (no funciona completo desde GitHub Pages).

## Páginas

| Página | Uso |
| --- | --- |
| index.html | Catálogo de equipos |
| configurador.html | Crear una cotización |
| resumen.html | Ver la cotización creada |
| gestion.html | Listar, editar y eliminar cotizaciones |

## Rutas de la API

| Método | Ruta |
| --- | --- |
| GET | /api/equipos |
| GET | /api/mejoras |
| GET | /api/cotizaciones |
| GET | /api/cotizaciones/:id |
| POST | /api/cotizaciones |
| PUT | /api/cotizaciones/:id |
| DELETE | /api/cotizaciones/:id |

Las cotizaciones se guardan en `data/cotizaciones.json`, que no se sube al repositorio.

## Integrantes

- Genner Leandro Rivas Romero (LeandroS03)
- Mesias Zambrano Jhon Jairo (Jhon-Mesias)
- Maykel Antonio Roldan Rezabala (Maykel-Roldan)
- Juan Sebastián Ruiz Giler (JuanSebs0)
