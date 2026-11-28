# ANDES — Autos eléctricos para la altura

**🌐 Ver sitio en vivo: [web-autos-electricos-3d.vercel.app](https://web-autos-electricos-3d.vercel.app)**

Sitio de lanzamiento de **ANDES Uno**, un auto eléctrico pensado para las carreteras del Perú: auto 3D interactivo, recorrido cinematográfico con el scroll, configurador de colores y mapa de cargadores con planificador de rutas.

> **Proyecto conceptual / demo.** ANDES es una marca ficticia. Precios, autonomías, cargadores, personas y testimonios son datos de ejemplo.

![Vista previa](docs/preview.jpg)

## Características

- **Auto 3D en tiempo real** (Three.js): estudio oscuro con iluminación de entorno, piso brillante, faros animados y sombra de contacto.
- **Inicio como película**: el scroll mueve la cámara por 5 tomas en arco alrededor del auto (GSAP ScrollTrigger).
- **Rayos X de la batería**: 54 celdas que pulsan en ola mientras la carrocería se vuelve transparente.
- **Configurador** de versión, pintura, aros e interior; la configuración se guarda en la URL para compartirla o reservarla.
- **Ruta Lima → Cusco** sobre el perfil de altitud, con la batería recalculada por kilómetro.
- **Mapa de cargadores** (Leaflet + OpenStreetMap) y planificador de viajes con estimación de ahorro.
- Reserva por WhatsApp, scroll suave (Lenis), cursor personalizado y animaciones de entrada.
- Rendimiento: el render 3D se pausa fuera de pantalla o con la pestaña oculta; `pixelRatio` limitado.

## Stack

| Herramienta | Uso |
|---|---|
| [Astro 7](https://astro.build) | Sitio estático |
| [Three.js](https://threejs.org) | Escena 3D (`GLTFLoader` + `MeshoptDecoder`) |
| [GSAP](https://gsap.com) + ScrollTrigger | Animaciones ligadas al scroll |
| [Lenis](https://lenis.darkroom.engineering) | Scroll suave |
| [Leaflet](https://leafletjs.com) | Mapa de cargadores |
| TypeScript | Lógica de la escena y utilidades |

## Estructura

```
├── public/
│   ├── img/            # Renders del auto e imágenes (WebP)
│   └── models/car.glb  # Modelo 3D comprimido (meshopt + WebP)
├── src/
│   ├── components/     # Nav, Footer, Preloader
│   ├── config/brand.ts # Datos editables: versiones, precios, colores, cargadores, rutas
│   ├── features/site.ts# Scroll suave, menú, cursor, contadores y entradas
│   ├── layouts/        # Layout base
│   ├── lib/config.ts   # Configuración del auto en la URL
│   ├── pages/          # index, uno, carga, reserva, nosotros, 404
│   ├── scene/car.ts    # Escena 3D
│   └── styles/         # Estilos globales
└── docs/render.astro.txt # Página auxiliar para generar los renders de public/img
```

## Ejecutar en local

Requiere Node.js 22.23.4 o superior.

```bash
npm install
npm run dev       # http://localhost:4332
npm run build     # genera dist/
npm run preview   # http://localhost:4333
```

Para regenerar los renders: copiar `docs/render.astro.txt` a `src/pages/render.astro`, abrir `/render?v=x,y,z,lookY,fov&c=color&x=1`, capturar, convertir a WebP y borrar la página.

### Comprimir el modelo 3D

```bash
npx gltf-transform optimize CarConcept.glb public/models/car.glb \
  --compress meshopt --texture-compress webp --texture-size 1024 \
  --palette false --instance false --join false --flatten false --simplify false
```

Las opciones `palette`, `join`, `flatten` e `instance` deben ir desactivadas para conservar los materiales de pintura por separado.

## Despliegue en Vercel

1. Importar el repositorio en [Vercel](https://vercel.com/new).
2. Framework preset: **Astro**.
3. Build command: `npm run build` · Output directory: `dist`.
4. Desplegar. No requiere variables de entorno.

Antes de un uso real: cambiar el número de WhatsApp de prueba en `src/config/brand.ts`, ajustar `site` en `astro.config.mjs` y usar un proveedor de teselas con clave (MapTiler, Stadia) en lugar de los servidores públicos de OpenStreetMap.

## Recursos utilizados

| Recurso | Uso en el sitio | Enlace |
|---|---|---|
| Car Concept (Eric Chadwick / DGG) | Modelo 3D del auto, comprimido y con materiales ajustados | [glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| OpenStreetMap | Mapa de puntos de carga | [openstreetmap.org](https://www.openstreetmap.org/copyright) |
| Unbounded, Inter, JetBrains Mono | Tipografías | [Google Fonts](https://fonts.google.com/) |

## Licencia

Código bajo licencia [MIT](LICENSE) © 2026 Brayan Huincho. El modelo 3D conserva su licencia CC BY 4.0.
