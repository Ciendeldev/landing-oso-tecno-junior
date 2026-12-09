# Oso Tecno · Tienda Online

Landing page de tecnología para Ciudad del Este, Paraguay: celulares, notebooks, tablets y accesorios. Publicada en [GitHub Pages](https://ciendeldev.github.io/landing-oso-tecno-junior/).

**Autor:** Junior · **Modalidad:** individual · **Entrega:** 9/12/2026

## Entrega del examen final

La carpeta `Junior_ExamenFinal/` respeta la estructura pedida en el enunciado y se abre con doble clic en `index.html`, sin servidor ni instalación:

```
Junior_ExamenFinal/
├── index.html
├── css/styles.css      (y css/fuentes/: Poppins e Inter locales)
├── js/script.js
├── img/                (logotipo y favicon en SVG)
└── datos/productos.json
```

- HTML5 semántico, estilos solo en `css/styles.css` y JavaScript solo en `js/script.js`. Sin frameworks, librerías ni CDN.
- Paleta del enunciado: #1D4ED8, #F59E0B, #F8FAFC y #0F172A. Tipografías Poppins (títulos) e Inter (texto), incluidas en la carpeta.
- Diseño adaptable con Flexbox, CSS Grid y media queries (incluida `max-width: 768px`).
- JavaScript: menú hamburguesa, lectura de `datos/productos.json` con `fetch` para destacados y catálogo (con copia embebida si el navegador bloquea la lectura local), filtros por categoría, búsqueda, lista de consulta para WhatsApp y validación del formulario de contacto.
- El formulario valida nombre, correo y mensaje y, si todo es correcto, prepara la consulta para enviarla por WhatsApp.

El `index.html` de la raíz solo redirige a `Junior_ExamenFinal/`, para que la dirección de GitHub Pages muestre la landing.

## Catálogo

29 productos: 8 celulares, 8 notebooks y All-in-One, 4 tablets y 9 accesorios de marca propia, con 7 destacados. Cada tarjeta muestra SKU, marca, modelo, detalle, stock, precio en guaraníes (IVA incluido) y referencia en dólares.

## Documentación

El SRS es **`documentacion/SRS-Oso-Tecno-Tienda-Online.pdf`** (versión 1.0, 9/12/2026), alineado con el enunciado del examen final. En `documentacion/LEEME.md` está el resumen de la entrega.

## Origen

La primera versión de la página se generó con Gemini (Google) a partir de `datos.md`, el documento de datos base del ejercicio. Después se reorganizó a mano en la estructura del enunciado: HTML, CSS y JavaScript separados, sin Tailwind ni recursos externos de estilo.
