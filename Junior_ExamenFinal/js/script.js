/* =========================================================
   Oso Tecno · Script único (JavaScript vanilla, sin librerías)
   Autor: Junior · Examen final
   Bloques:
     1. Configuración y utilidades
     2. Carga del catálogo (fetch + copia de respaldo)
     3. Tarjetas de producto
     4. Destacados, filtros y búsqueda
     5. Lista de consulta (panel lateral)
     6. Menú hamburguesa
     7. Promociones del hero
     8. Formulario de contacto con validación
     9. Botón para volver arriba
    10. Inicio
   ========================================================= */
"use strict";

/* ---------- 1. Configuración y utilidades ---------- */
const WHATSAPP = "595973111333";
const CATEGORIAS = {
  celulares: "Celulares",
  notebooks: "Notebooks y All-in-One",
  tablets: "Tablets",
  accesorios: "Accesorios"
};

const estado = {
  productos: [],
  categoria: "todos",
  busqueda: "",
  lista: []
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

function formatearGuaranies(monto) {
  return "Gs. " + monto.toLocaleString("es-PY");
}

function enlaceWhatsApp(texto) {
  return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto);
}

// Evita que un texto del catálogo se interprete como HTML.
function escapar(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function mostrarAviso(mensaje) {
  const aviso = $("#aviso");
  aviso.textContent = mensaje;
  aviso.hidden = false;
  clearTimeout(mostrarAviso.temporizador);
  mostrarAviso.temporizador = setTimeout(() => { aviso.hidden = true; }, 2400);
}

/* ---------- 2. Carga del catálogo ---------- */
// Descarta registros incompletos y SKU repetidos antes de mostrarlos.
function validarProductos(datos) {
  if (!Array.isArray(datos)) return [];
  const vistos = new Set();
  return datos.filter((p) => {
    const valido = p &&
      typeof p.sku === "string" && p.sku !== "" && !vistos.has(p.sku) &&
      typeof p.modelo === "string" && p.modelo !== "" &&
      typeof p.marca === "string" &&
      Object.prototype.hasOwnProperty.call(CATEGORIAS, p.categoria) &&
      Number.isFinite(p.precio_pyg) && p.precio_pyg > 0 &&
      Number.isFinite(p.precio_usd_ref) &&
      Number.isInteger(p.stock) && p.stock >= 0;
    if (valido) vistos.add(p.sku);
    return valido;
  });
}

async function cargarCatalogo() {
  // Publicada en un servidor (GitHub Pages), la lectura con fetch funciona.
  try {
    const respuesta = await fetch("datos/productos.json", { cache: "no-cache" });
    if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
    const productos = validarProductos(await respuesta.json());
    if (productos.length > 0) return productos;
  } catch (error) {
    // Al abrir index.html con doble clic, el navegador bloquea fetch sobre archivos locales.
  }
  // Copia de respaldo incluida en index.html.
  try {
    const respaldo = JSON.parse($("#catalogo-respaldo").textContent);
    return validarProductos(respaldo);
  } catch (error) {
    return [];
  }
}

/* ---------- 3. Tarjetas de producto ---------- */
const ICONOS = {
  celulares: '<svg fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2.5"/><line x1="10" y1="5" x2="14" y2="5" stroke-linecap="round"/><circle cx="12" cy="18.5" r="1" fill="currentColor"/></svg>',
  notebooks: '<svg fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 18h20" stroke-linecap="round"/></svg>',
  tablets: '<svg fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="18.5" r="1" fill="currentColor"/></svg>',
  accesorios: '<svg fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>'
};

function crearTarjeta(p, enDestacados) {
  const stockBajo = p.stock > 0 && p.stock <= 3;
  const stock = stockBajo
    ? '<span class="stock stock-bajo">¡Quedan solo ' + p.stock + '!</span>'
    : '<span class="stock">Stock: ' + p.stock + ' unid.</span>';
  const insignia = p.destacado ? '<span class="insignia-destacado">Destacado</span>' : "";
  const mensaje = "Hola Oso Tecno! Quiero consultar / reservar el producto: " + p.modelo +
    " (SKU: " + p.sku + ") - " + formatearGuaranies(p.precio_pyg);

  return (
    '<article class="producto' + (p.destacado && enDestacados ? " producto-destacado" : "") + '">' +
      '<div>' +
        '<div class="producto-cabecera">' +
          '<div class="producto-fila"><span class="sku">' + escapar(p.sku) + '</span>' + insignia + '</div>' +
          '<div class="producto-identidad">' +
            '<span class="producto-icono icono-' + p.categoria + '" aria-hidden="true">' + ICONOS[p.categoria] + '</span>' +
            '<div>' +
              '<p class="producto-marca">' + escapar(p.marca) + ' · ' + CATEGORIAS[p.categoria] + '</p>' +
              '<h3 class="producto-nombre">' + escapar(p.modelo) + '</h3>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="producto-cuerpo">' +
          '<p class="producto-descripcion">' + escapar(p.descripcion) + '</p>' +
          '<div class="producto-fila-chica">' + stock + '<span>IVA incluido</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="producto-pie">' +
        '<div>' +
          '<p class="precio">' + formatearGuaranies(p.precio_pyg) + '</p>' +
          '<p class="precio-usd">Ref. USD ' + p.precio_usd_ref.toLocaleString("en-US") + '</p>' +
        '</div>' +
        '<div class="producto-botones">' +
          '<a class="btn btn-primario" href="' + enlaceWhatsApp(mensaje) + '" target="_blank" rel="noopener noreferrer">Consultar / Reservar</a>' +
          '<button type="button" class="btn-agregar" data-agregar="' + escapar(p.sku) + '" title="Agregar a mi lista de consulta" aria-label="Agregar ' + escapar(p.modelo) + ' a mi lista de consulta">' +
            '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
    '</article>'
  );
}

/* ---------- 4. Destacados, filtros y búsqueda ---------- */
function mostrarDestacados() {
  const destacados = estado.productos.filter((p) => p.destacado);
  $("#grilla-destacados").innerHTML = destacados.map((p) => crearTarjeta(p, true)).join("");
}

function productosFiltrados() {
  const texto = estado.busqueda.trim().toLowerCase();
  return estado.productos.filter((p) => {
    const coincideCategoria = estado.categoria === "todos" || p.categoria === estado.categoria;
    const coincideTexto = !texto ||
      p.modelo.toLowerCase().includes(texto) ||
      p.marca.toLowerCase().includes(texto) ||
      p.sku.toLowerCase().includes(texto) ||
      p.descripcion.toLowerCase().includes(texto);
    return coincideCategoria && coincideTexto;
  });
}

function mostrarCatalogo() {
  const lista = productosFiltrados();
  $("#contador-resultados").textContent = "Mostrando " + lista.length + " de " + estado.productos.length + " productos";
  $("#sin-resultados").hidden = lista.length > 0;
  $("#grilla-catalogo").innerHTML = lista.map((p) => crearTarjeta(p, false)).join("");
}

function elegirCategoria(categoria) {
  estado.categoria = categoria;
  $$(".pestana").forEach((pestana) => {
    const activa = pestana.dataset.categoria === categoria;
    pestana.classList.toggle("activa", activa);
    pestana.setAttribute("aria-pressed", String(activa));
  });
  mostrarCatalogo();
}

function iniciarFiltros() {
  $$(".pestana").forEach((pestana) => {
    pestana.addEventListener("click", () => elegirCategoria(pestana.dataset.categoria));
  });

  $("#buscar").addEventListener("input", (evento) => {
    estado.busqueda = evento.target.value;
    mostrarCatalogo();
  });

  $("#limpiar-filtros").addEventListener("click", () => {
    estado.busqueda = "";
    $("#buscar").value = "";
    elegirCategoria("todos");
  });
}

/* ---------- 5. Lista de consulta (panel lateral) ---------- */
function agregarALista(sku) {
  const producto = estado.productos.find((p) => p.sku === sku);
  if (!producto) return;
  const existente = estado.lista.find((item) => item.sku === sku);
  if (existente) {
    existente.cantidad += 1;
  } else {
    estado.lista.push({ sku: producto.sku, modelo: producto.modelo, precio_pyg: producto.precio_pyg, precio_usd_ref: producto.precio_usd_ref, cantidad: 1 });
  }
  actualizarLista();
  mostrarAviso("Agregado: " + producto.modelo);
}

function quitarDeLista(sku) {
  estado.lista = estado.lista.filter((item) => item.sku !== sku);
  actualizarLista();
}

function actualizarLista() {
  const unidades = estado.lista.reduce((total, item) => total + item.cantidad, 0);
  $("#lista-contador").textContent = unidades;

  if (estado.lista.length === 0) {
    $("#lista-items").innerHTML =
      '<div class="panel-vacio"><strong>Tu lista está vacía</strong>Pulsá el botón "+" en cualquier tarjeta del catálogo para armar tu consulta.</div>';
    $("#lista-total-pyg").textContent = "Gs. 0";
    $("#lista-total-usd").textContent = "USD 0";
    $("#lista-whatsapp").href = enlaceWhatsApp("Hola! Quiero consultar por un producto");
    return;
  }

  let totalPyg = 0;
  let totalUsd = 0;
  const lineas = ["Hola Oso Tecno! Quiero consultar disponibilidad y reserva de los siguientes productos:"];

  $("#lista-items").innerHTML = estado.lista.map((item) => {
    const subtotal = item.precio_pyg * item.cantidad;
    totalPyg += subtotal;
    totalUsd += item.precio_usd_ref * item.cantidad;
    lineas.push("- (" + item.cantidad + "x) " + item.modelo + " [" + item.sku + "] - " + formatearGuaranies(subtotal));
    return (
      '<div class="item-lista">' +
        '<div>' +
          '<span class="sku">' + escapar(item.sku) + '</span>' +
          '<p class="item-lista-nombre">' + escapar(item.modelo) + '</p>' +
          '<p class="item-lista-detalle">Cantidad: <strong>' + item.cantidad + '</strong> · ' + formatearGuaranies(subtotal) + '</p>' +
        '</div>' +
        '<button type="button" class="btn-quitar" data-quitar="' + escapar(item.sku) + '">Quitar</button>' +
      '</div>'
    );
  }).join("");

  lineas.push("Total estimado: " + formatearGuaranies(totalPyg) + " (Ref. USD " + totalUsd + ")");
  $("#lista-total-pyg").textContent = formatearGuaranies(totalPyg);
  $("#lista-total-usd").textContent = "USD " + totalUsd.toLocaleString("en-US");
  $("#lista-whatsapp").href = enlaceWhatsApp(lineas.join("\n"));
}

function abrirPanel() {
  $("#panel-lista").hidden = false;
  $("#panel-lista .btn-cerrar").focus();
}

function cerrarPanel() {
  if ($("#panel-lista").hidden) return;
  $("#panel-lista").hidden = true;
  $("#abrir-lista").focus();
}

function iniciarLista() {
  // Un solo escuchador para los botones "+" de todas las tarjetas (delegación de eventos).
  document.addEventListener("click", (evento) => {
    const agregar = evento.target.closest("[data-agregar]");
    if (agregar) agregarALista(agregar.dataset.agregar);
    const quitar = evento.target.closest("[data-quitar]");
    if (quitar) quitarDeLista(quitar.dataset.quitar);
  });
  $("#abrir-lista").addEventListener("click", abrirPanel);
  $$("[data-cerrar-panel]").forEach((elemento) => elemento.addEventListener("click", cerrarPanel));
  $("#vaciar-lista").addEventListener("click", () => {
    estado.lista = [];
    actualizarLista();
  });
  actualizarLista();
}

/* ---------- 6. Menú hamburguesa ---------- */
function iniciarMenu() {
  const boton = $("#boton-menu");
  const menu = $("#menu-movil");

  const cerrarMenu = () => {
    menu.hidden = true;
    boton.setAttribute("aria-expanded", "false");
    boton.setAttribute("aria-label", "Abrir menú de navegación");
  };

  boton.addEventListener("click", () => {
    const abrir = menu.hidden;
    menu.hidden = !abrir;
    boton.setAttribute("aria-expanded", String(abrir));
    boton.setAttribute("aria-label", abrir ? "Cerrar menú de navegación" : "Abrir menú de navegación");
  });
  menu.querySelectorAll("a").forEach((enlace) => enlace.addEventListener("click", cerrarMenu));

  document.addEventListener("keydown", (evento) => {
    if (evento.key !== "Escape") return;
    if (!menu.hidden) { cerrarMenu(); boton.focus(); }
    cerrarPanel();
  });
}

/* ---------- 7. Promociones del hero ---------- */
function iniciarPromociones() {
  const promos = $$(".promo");
  const puntos = $$(".promo-punto");
  let activa = 0;

  const resaltar = (indice) => {
    activa = indice;
    promos.forEach((promo, i) => promo.classList.toggle("activa", i === indice));
    puntos.forEach((punto, i) => punto.classList.toggle("activo", i === indice));
  };

  puntos.forEach((punto) => {
    punto.addEventListener("click", () => resaltar(Number(punto.dataset.promo)));
  });

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => resaltar((activa + 1) % promos.length), 4500);
  }
}

/* ---------- 8. Formulario de contacto con validación ---------- */
const REGLAS = {
  nombre: (valor) => {
    if (valor === "") return "Escribí tu nombre.";
    if ((valor.match(/\p{L}/gu) || []).length < 2) return "El nombre debe tener al menos 2 letras.";
    return "";
  },
  correo: (valor) => {
    if (valor === "") return "Escribí tu correo electrónico.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor)) return "El correo no tiene un formato válido (ejemplo: nombre@correo.com).";
    return "";
  },
  mensaje: (valor) => {
    if (valor === "") return "Escribí tu consulta.";
    if (valor.length < 10) return "El mensaje debe tener al menos 10 caracteres.";
    return "";
  }
};

function validarCampo(nombre) {
  const campo = document.getElementById(nombre);
  const error = REGLAS[nombre](campo.value.trim());
  document.getElementById("error-" + nombre).textContent = error;
  campo.closest(".campo").classList.toggle("invalido", error !== "");
  campo.setAttribute("aria-invalid", String(error !== ""));
  return error === "";
}

function iniciarFormulario() {
  const formulario = $("#formulario-contacto");
  const estadoFormulario = $("#estado-formulario");

  Object.keys(REGLAS).forEach((nombre) => {
    const campo = document.getElementById(nombre);
    campo.addEventListener("blur", () => validarCampo(nombre));
    campo.addEventListener("input", () => {
      if (campo.closest(".campo").classList.contains("invalido")) validarCampo(nombre);
    });
  });

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const validos = Object.keys(REGLAS).map(validarCampo);
    estadoFormulario.hidden = false;

    if (validos.includes(false)) {
      estadoFormulario.className = "estado-formulario fallo";
      estadoFormulario.textContent = "Revisá los campos marcados en rojo.";
      formulario.querySelector(".campo.invalido input, .campo.invalido textarea").focus();
      return;
    }

    // La página es estática: la consulta se entrega por WhatsApp con los datos ya escritos.
    const nombre = $("#nombre").value.trim();
    const texto = "Hola Oso Tecno! Soy " + nombre + " (" + $("#correo").value.trim() + ").\n" + $("#mensaje").value.trim();
    estadoFormulario.className = "estado-formulario exito";
    estadoFormulario.innerHTML = "¡Gracias, " + escapar(nombre) + "! Tu consulta está lista. " +
      '<a href="' + enlaceWhatsApp(texto) + '" target="_blank" rel="noopener noreferrer">Enviarla por WhatsApp</a>.';
    formulario.reset();
    Object.keys(REGLAS).forEach((campo) => document.getElementById(campo).removeAttribute("aria-invalid"));
  });
}

/* ---------- 9. Botón para volver arriba ---------- */
function iniciarVolverArriba() {
  const boton = $("#volver-arriba");
  const revisar = () => { boton.hidden = window.scrollY < 600; };
  window.addEventListener("scroll", revisar, { passive: true });
  boton.addEventListener("click", () => window.scrollTo({ top: 0 }));
  revisar();
}

/* ---------- 10. Inicio ---------- */
document.addEventListener("DOMContentLoaded", async () => {
  iniciarMenu();
  iniciarPromociones();
  iniciarFormulario();
  iniciarVolverArriba();
  iniciarFiltros();
  iniciarLista();

  estado.productos = await cargarCatalogo();
  if (estado.productos.length === 0) {
    const aviso = '<p class="aviso-carga">No pudimos cargar el catálogo. Consultanos por WhatsApp al +595 973 111 333.</p>';
    $("#grilla-destacados").innerHTML = aviso;
    $("#grilla-catalogo").innerHTML = aviso;
    $("#contador-resultados").textContent = "Catálogo no disponible";
    return;
  }
  mostrarDestacados();
  mostrarCatalogo();
});
