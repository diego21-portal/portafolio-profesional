# Portafolio profesional de Diego Alessandro Portal

Portafolio Full Stack con React, Vite y Express. La portada reúne AgroNexus, AdoptMe API, Pagila Retail Analytics, VINUM, Turnos y Reservas y AutoMarket PRO en una cuadrícula Bento responsive con filtros por categoría y casos de estudio. Cada ficha explica el problema, mi aporte, una decisión técnica y cómo comprobar el resultado.

## Requisitos

- Node.js 24.x con npm.

## Ejecutar en local

Desde la carpeta que contiene `backend` y `frontend`, instala las dependencias.

```sh
npm --prefix backend ci
npm --prefix frontend ci
```

Inicia Express en una terminal.

```sh
npm --prefix backend run dev
```

Inicia Vite en otra terminal, también desde la carpeta principal.

```sh
npm --prefix frontend run dev
```

Abre la dirección que imprime Vite, normalmente `http://localhost:5173`. Express escucha en `http://localhost:3001`. Durante el desarrollo, Vite reenvía las peticiones de `/api` a Express.

## API y contenido

| Ruta | Respuesta |
| --- | --- |
| `GET /api/projects` | Catálogo completo en JSON. |
| `GET /api/projects/agronexus` | Ficha de AgroNexus en JSON. |
| `GET /api/projects/proyecto-inexistente` | Estado `404` con un mensaje en JSON. |

Edita los casos de estudio en `backend/projects.js`, los datos de contacto en `frontend/src/profile.js` y las capturas en `frontend/public/media/`.

## Verificar cambios

```sh
npm --prefix backend test
npm --prefix frontend run lint
npm --prefix frontend run build
```

Las pruebas de Express arrancan su propio servidor en un puerto libre. El flujo **Verificar portafolio** ejecuta estas comprobaciones en GitHub Actions al actualizar `main` o al abrir un pull request hacia esa rama.
