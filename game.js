"use strict";

const lienzo = document.getElementById("game");
const contexto = lienzo.getContext("2d");
const botonJugar = document.getElementById("playBtn");
const botonArcade = document.getElementById("arcadeBtn");
const botonGrabar = document.getElementById("recordBtn") || { disabled: false, textContent: "", addEventListener() {} };
const botonParar = document.getElementById("stopBtn");
const selectorChart = document.getElementById("chartSelect") || { disabled: false, value: "", options: [], add() {}, addEventListener() {} };
const selectorCancion = document.getElementById("songSelect");
const botonDescargarChart = document.getElementById("downloadChartBtn") || { disabled: true, addEventListener() {} };
const textoEstado = document.getElementById("statusText");

const ANCHO_BASE = 980;
const ALTO_BASE = 680;
const CARRILES = ["L", "D", "U", "R"];
const TECLA_A_CARRIL = {
  ArrowLeft: "L",
  ArrowDown: "D",
  ArrowUp: "U",
  ArrowRight: "R"
};

const TIEMPO_VIAJE = 2.4;
const VENTANA_PERFECTO = 0.14;
const VENTANA_OK = 0.26;
const ANTIRREBOTE = 0.08;
const UMBRAL_HOLD_GRABACION = 0.45;
const TIEMPO_HOLD_JUGAR = 0.6;
const TICKS_HOLD_POR_SEGUNDO = 8;
const PUNTOS_TICK_HOLD = 10;
const PUNTOS_PERFECTO = 300;
const PUNTOS_OK = 120;
const PASO_OFFSET_MS = 10;
const LIMITE_OFFSET_MS = 500;
const TIEMPO_SPRITE_SIMPLE = 0.18;
const TIEMPO_SPRITE_HOLD = 0.25;
const FPS_SPRITE_HOLD = 8;
const MAX_FALLOS_ARCADE = 2;

let idCargaChart = 0;

const COLORES = {
  paper: "#fafafa",
  track: "#282837",
  lane: "#373748",
  receiver: "#e6e6f5",
  text: "#1e1e28",
  faint: "#666678",
  accent: "#dc1e5a",
  accentDark: "#b40f3c",
  perfect: "#ffc81e",
  ok: "#3cb4ff",
  miss: "#ff3c3c",
  holdBg: "#50461e",
  holdFill: "#ffb432"
};

const rutasAssets = {
  arrows: {
    L: "Assets/flecha_L.png",
    D: "Assets/flecha_D.png",
    U: "Assets/flecha_U.png",
    R: "Assets/flecha_R.png"
  },
  sprites: {
    hombre_idle: "SpriteSheet/HOMBRE 5.png",
    hombre_transition: "SpriteSheet/HOMBRE 2.png",
    hombre_izquierda: "SpriteSheet/HOMBRE 1.png",
    hombre_derecha: "SpriteSheet/HOMBRE 3.png",
    hombre_arriba: "SpriteSheet/HOMBRE 1.png",
    hombre_abajo: "SpriteSheet/atras hombre.png",
    hombre_izquierda_hold_1: "SpriteSheet/HOMBRE IZQ1.png",
    hombre_izquierda_hold_2: "SpriteSheet/HOMBRE IZQ2.png",
    hombre_izquierda_hold_3: "SpriteSheet/HOMBRE IZQ3.png",
    hombre_derecha_hold_1: "SpriteSheet/HOMBRE DRX1.png",
    hombre_derecha_hold_2: "SpriteSheet/HOMBRE DRX2.png",
    hombre_derecha_hold_3: "SpriteSheet/HOMBRE DRX3.png",
    mujer_idle: "SpriteSheet/MUJER 5.png",
    mujer_transition: "SpriteSheet/MUJER 2.png",
    mujer_izquierda: "SpriteSheet/MUJER 1.png",
    mujer_derecha: "SpriteSheet/MUJER 3.png",
    mujer_arriba: "SpriteSheet/MUJER 1.png",
    mujer_abajo: "SpriteSheet/atras mujer.png",
    mujer_izquierda_hold_1: "SpriteSheet/MUJER IZQ1.png",
    mujer_izquierda_hold_2: "SpriteSheet/MUJER IZQ2.png",
    mujer_izquierda_hold_3: "SpriteSheet/MUJER IZQ3.png",
    mujer_derecha_hold_1: "SpriteSheet/MUJER DRX1.png",
    mujer_derecha_hold_2: "SpriteSheet/MUJER DRX2.png",
    mujer_derecha_hold_3: "SpriteSheet/MUJER DRX3.png"
  },
  logos: {
    cf: "Assets/CF.png",
    jt: "Assets/JT.png"
  }
};

const NOMBRES_PERSONAJES = {
  hombre: "Bailaor",
  mujer: "Bailaora"
};

const NIVELES_ARCADE = [
  {
    nombre: "Nivel 1",
    cancion: "Redoble",
    audio: "Assets/redoble.wav",
    chart: "Assets/chart_redoble.json"
  },
  {
    nombre: "Nivel 2",
    cancion: "Verdolaga",
    audio: "Assets/verdolaga.wav",
    chart: "Assets/chart_verdolaga.json"
  },
  {
    nombre: "Nivel 3",
    cancion: "Gatojotas",
    audio: "Assets/gatojotas.wav",
    chart: "Assets/chart_gatojotas.json"
  }
];

const chartsRespaldo = {
  "Assets/chart_verdolaga.json": {
    notas: [
      { t: 0.7968, dir: "L" }, { t: 1.4768, dir: "R" },
      { t: 2.232, dir: "L" }, { t: 3.0188, dir: "R" },
      { t: 3.7878, dir: "L" }, { t: 4.552, dir: "R" },
      { t: 5.3562, dir: "L" }, { t: 6.1688, dir: "R" },
      { t: 6.95, dir: "L" }, { t: 7.7137, dir: "R" },
      { t: 8.4547, dir: "L" }, { t: 9.2924, dir: "R" },
      { t: 10.0588, dir: "L" }, { t: 10.8488, dir: "R" },
      { t: 11.646, dir: "L" }, { t: 12.4224, dir: "R" },
      { t: 13.2255, dir: "L", dur: 0.99 }, { t: 14.7855, dir: "R", dur: 0.92 },
      { t: 16.3109, dir: "L", dur: 1.043 }, { t: 17.8352, dir: "R", dur: 0.99 },
      { t: 19.462, dir: "L", dur: 1.075 }, { t: 21.0321, dir: "R", dur: 0.972 },
      { t: 22.5354, dir: "L", dur: 1.092 }, { t: 24.1489, dir: "R", dur: 0.968 },
      { t: 25.8161, dir: "U" }, { t: 26.5981, dir: "D" },
      { t: 27.3295, dir: "L" }, { t: 28.1464, dir: "R" },
      { t: 28.9259, dir: "L", dur: 1.015 }, { t: 30.4838, dir: "R", dur: 1.011 },
      { t: 32.0744, dir: "U" }, { t: 32.7369, dir: "D" },
      { t: 33.4597, dir: "L" }, { t: 34.3277, dir: "R" },
      { t: 35.1304, dir: "L", dur: 1.03 }, { t: 36.6816, dir: "R", dur: 0.914 },
      { t: 38.2639, dir: "L" }, { t: 38.9953, dir: "R" },
      { t: 39.8119, dir: "L" }, { t: 40.6014, dir: "R", dur: 1.049 },
      { t: 42.1877, dir: "L" }, { t: 42.9453, dir: "R" }
    ]
  },
  "Assets/chart_redoble.json": {
    notas: [
      { t: 1.1334, dir: "L" }, { t: 1.9249, dir: "R" },
      { t: 2.7799, dir: "L" }, { t: 3.5296, dir: "R" },
      { t: 4.3052, dir: "L" }, { t: 5.0633, dir: "R" },
      { t: 5.8459, dir: "L" }, { t: 6.6375, dir: "R" },
      { t: 7.4127, dir: "L" }, { t: 8.2253, dir: "R" },
      { t: 9.0312, dir: "L" }, { t: 9.8255, dir: "R" },
      { t: 10.5871, dir: "L" }, { t: 11.3344, dir: "R" },
      { t: 12.1991, dir: "L" }, { t: 12.9775, dir: "R" },
      { t: 13.7531, dir: "L" }, { t: 14.5855, dir: "R" },
      { t: 15.3821, dir: "L", dur: 0.975 }, { t: 16.9487, dir: "R", dur: 1.017 },
      { t: 18.4919, dir: "L", dur: 1.101 }, { t: 20.1238, dir: "R", dur: 1.035 },
      { t: 21.7061, dir: "L", dur: 1.051 }, { t: 23.3032, dir: "R" },
      { t: 24.0713, dir: "L" }, { t: 24.8673, dir: "R" },
      { t: 25.8691, dir: "U" }, { t: 26.4004, dir: "U" },
      { t: 27.1858, dir: "U" }, { t: 27.9824, dir: "D" },
      { t: 28.7535, dir: "D" }, { t: 29.5277, dir: "D" },
      { t: 31.8373, dir: "U" }, { t: 32.581, dir: "U" },
      { t: 33.4011, dir: "U" }, { t: 34.9911, dir: "D" },
      { t: 35.7813, dir: "D" }, { t: 36.6011, dir: "D" },
      { t: 37.3824, dir: "L" }, { t: 38.1754, dir: "R" },
      { t: 38.9955, dir: "L" }, { t: 39.8122, dir: "R" },
      { t: 40.6347, dir: "L", dur: 1.041 }, { t: 42.2733, dir: "R" },
      { t: 43.0368, dir: "L" }, { t: 43.8212, dir: "R" },
      { t: 44.6052, dir: "R", dur: 1.034 }, { t: 46.2254, dir: "L", dur: 1.05 },
      { t: 47.8274, dir: "R", dur: 0.965 }, { t: 49.4003, dir: "L" },
      { t: 50.1935, dir: "R" }
    ]
  },
  "Assets/chart_gatojotas.json": {
    notas: [
      { t: 1.1012, dir: "L" }, { t: 1.9441, dir: "R" },
      { t: 2.8325, dir: "L" }, { t: 3.7286, dir: "R" },
      { t: 4.5671, dir: "L" }, { t: 5.447, dir: "R" },
      { t: 6.3566, dir: "L" }, { t: 7.2229, dir: "R" },
      { t: 8.0926, dir: "L" }, { t: 9.0008, dir: "R" },
      { t: 9.8848, dir: "L" }, { t: 10.7881, dir: "R" },
      { t: 11.6607, dir: "L" }, { t: 12.5781, dir: "R" },
      { t: 13.373, dir: "U" }, { t: 13.6146, dir: "D" },
      { t: 13.8828, dir: "L" }, { t: 14.2169, dir: "R" },
      { t: 15.1344, dir: "R" }, { t: 15.9944, dir: "L" },
      { t: 16.8424, dir: "R" }, { t: 17.7498, dir: "L" },
      { t: 18.6231, dir: "R" }, { t: 19.5319, dir: "L" },
      { t: 20.368, dir: "U" }, { t: 20.6263, dir: "D" },
      { t: 20.9425, dir: "L" }, { t: 21.3158, dir: "R" },
      { t: 22.1638, dir: "L", dur: 1.174 }, { t: 24.7164, dir: "R", dur: 1.068 },
      { t: 26.5347, dir: "L" }, { t: 27.4201, dir: "R" },
      { t: 28.266, dir: "L", dur: 1.013 }, { t: 30.0368, dir: "R", dur: 0.971 },
      { t: 31.8363, dir: "L" }, { t: 32.7126, dir: "R" },
      { t: 33.6117, dir: "L" }, { t: 34.4327, dir: "R" },
      { t: 35.2964, dir: "U" }, { t: 35.5944, dir: "D" },
      { t: 35.8606, dir: "L" }, { t: 36.2086, dir: "R" },
      { t: 37.0614, dir: "U" }, { t: 37.3412, dir: "D" },
      { t: 37.6309, dir: "L" }, { t: 38.0209, dir: "R" },
      { t: 38.8189, dir: "U" }, { t: 39.1045, dir: "D" },
      { t: 39.4163, dir: "L" }, { t: 39.7413, dir: "R" },
      { t: 40.5505, dir: "L", dur: 0.63 }
    ]
  },
  "chart.json": {
    notas: [
      { t: 1.076, dir: "L" },
      { t: 2.719, dir: "R" },
      { t: 4.445, dir: "L" },
      { t: 5.492, dir: "R" },
      { t: 6.49, dir: "L" },
      { t: 7.421, dir: "R" },
      { t: 8.362, dir: "L" },
      { t: 9.208, dir: "R" },
      { t: 10.158, dir: "L" },
      { t: 11.088, dir: "R" }
    ]
  },
  "Prueba jota postmoderna.json": {
    notas: [
      { t: 0.887, dir: "L" }, { t: 1.488, dir: "R" },
      { t: 2.251, dir: "L" }, { t: 3.013, dir: "R" },
      { t: 3.826, dir: "L" }, { t: 4.575, dir: "R" },
      { t: 5.382, dir: "L" }, { t: 6.175, dir: "R" },
      { t: 6.926, dir: "L" }, { t: 7.693, dir: "R" },
      { t: 8.457, dir: "L" }, { t: 9.227, dir: "R" },
      { t: 10.069, dir: "L" }, { t: 10.789, dir: "R" },
      { t: 11.589, dir: "L" }, { t: 12.419, dir: "R" },
      { t: 13.224, dir: "L", dur: 1.003 }, { t: 14.757, dir: "R", dur: 0.944 },
      { t: 16.388, dir: "L", dur: 0.986 }, { t: 17.851, dir: "R", dur: 1.037 },
      { t: 19.474, dir: "L", dur: 0.961 }, { t: 21.031, dir: "R", dur: 0.996 },
      { t: 22.644, dir: "L", dur: 0.982 }, { t: 24.15, dir: "R", dur: 0.938 },
      { t: 25.747, dir: "L" }, { t: 26.584, dir: "R" },
      { t: 27.398, dir: "U" }, { t: 28.111, dir: "D" },
      { t: 28.916, dir: "L" }, { t: 29.676, dir: "R" },
      { t: 30.471, dir: "U" }, { t: 31.244, dir: "D" },
      { t: 32.058, dir: "L" }, { t: 32.854, dir: "R" },
      { t: 33.59, dir: "U" }, { t: 34.332, dir: "D" },
      { t: 35.156, dir: "L" }, { t: 35.951, dir: "R" },
      { t: 36.678, dir: "U" }, { t: 37.446, dir: "D" },
      { t: 38.263, dir: "L" }, { t: 39.057, dir: "R" },
      { t: 39.784, dir: "U" }, { t: 40.615, dir: "D" },
      { t: 41.446, dir: "L" }, { t: 42.213, dir: "R" },
      { t: 42.96, dir: "L" }, { t: 43.805, dir: "R" },
      { t: 44.705, dir: "L" }
    ]
  }
};

const imagenes = { arrows: {}, sprites: {}, logos: {} };
const audio = new Audio();
audio.preload = "auto";

const estado = {
  modo: "menu",
  tipoPartida: "practice",
  nivelArcade: 0,
  puntuacionArcade: 0,
  resultado: null,
  notas: [],
  grabadas: [],
  chartGrabado: null,
  chartGrabadoCancion: null,
  teclas: Object.fromEntries(CARRILES.map((lane) => [lane, false])),
  inicioTecla: Object.fromEntries(CARRILES.map((lane) => [lane, 0])),
  ultimaPulsacion: Object.fromEntries(CARRILES.map((lane) => [lane, -999])),
  efectos: [],
  puntuacion: 0,
  combo: 0,
  maxCombo: 0,
  perfectos: 0,
  oks: 0,
  fallos: 0,
  offsetMs: 0,
  inicioEnMs: 0,
  personajeGrabacion: null,
  carrilSprite: null,
  spritePulsadoEn: 0,
  mensaje: "",
  mensajeHasta: 0,
  countdownInicio: 0,
  countdownModoPost: null
};

/**
 * Detecta si se ejecuta desde dispositivo móvil.
 * Entrada: ninguna.
 * Salida: boolean; true si es móvil, false si es PC/tablet.
 */
function esMobile() {
  const userAgent = navigator.userAgent || navigator.vendor || window.opera;
  const regexMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i;
  return regexMobile.test(userAgent.toLowerCase());
}

/**
 * Carga una imagen y resuelve siempre, devolviendo null si falla.
 * Entrada: ruta relativa del archivo de imagen.
 * Salida: Promise<HTMLImageElement|null>.
 */
function cargarImagen(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = encodeURI(src);
  });
}

/**
 * Precarga flechas y sprites antes de iniciar el bucle de dibujo.
 * Entrada: ninguna; usa rutasAssets.
 * Salida: Promise<void>; rellena imagenes.arrows e imagenes.sprites.
 */
async function cargarAssets() {
  await Promise.all(CARRILES.map(async (lane) => {
    imagenes.arrows[lane] = await cargarImagen(rutasAssets.arrows[lane]);
  }));
  await Promise.all(Object.entries(rutasAssets.sprites).map(async ([name, src]) => {
    imagenes.sprites[name] = await cargarImagen(src);
  }));
  await Promise.all(Object.entries(rutasAssets.logos).map(async ([name, src]) => {
    imagenes.logos[name] = await cargarImagen(src);
  }));
}

/**
 * Carga un chart desde archivo, desde la grabacion en memoria o desde respaldo.
 * Entrada: nombre/valor seleccionado del chart.
 * Salida: Promise<Array> de notas normalizadas.
 */
async function cargarChart(name) {
  if (name === "__recorded__" && estado.chartGrabado) {
    return normalizarNotas(estado.chartGrabado.notas || []);
  }
  try {
    const res = await fetch(encodeURI(name), { cache: "no-store" });
    if (!res.ok) throw new Error("No se pudo cargar el chart");
    const data = await res.json();
    return normalizarNotas(data.notas || data.notes || []);
  } catch {
    return normalizarNotas((chartsRespaldo[name] || chartsRespaldo["chart.json"]).notas);
  }
}

/**
 * Convierte las pulsaciones grabadas en objetos de chart exportables.
 * Entrada: estado.grabadas con tiempos, carriles y duraciones.
 * Salida: array de notas {t, dir, dur?}.
 */
function entradasGrabadasANotas() {
  return estado.grabadas.map((entry) => {
    const note = { t: Number(entry.t.toFixed(4)), dir: entry.lane };
    if (entry.dur >= UMBRAL_HOLD_GRABACION) note.dur = Number(entry.dur.toFixed(3));
    return note;
  });
}

/**
 * Limpia y ordena las notas leidas del JSON para uso interno del juego.
 * Entrada: array de notas crudas con t, dir/lane y dur opcional.
 * Salida: array de notas validas con estado de juicio y hold inicializado.
 */
function normalizarNotas(notes) {
  return notes
    .map((note) => {
      const t = Number(note.t);
      const dur = Number(note.dur || 0);
      const holdDur = Number.isFinite(dur) && dur >= UMBRAL_HOLD_GRABACION ? dur : 0;
      return {
        t,
        lane: String(note.dir || note.lane || "").trim().toUpperCase(),
        dur: holdDur,
        judged: false,
        hit: false,
        holdActive: false,
        holdEnd: 0,
        holdTickLast: 0,
        holdStartReal: -1,
        holdReleaseReal: -1
      };
    })
    .filter((note) => Number.isFinite(note.t) && note.t >= 0 && CARRILES.includes(note.lane))
    .sort((a, b) => a.t - b.t);
}

/**
 * Registra un fallo de juego por nota perdida o pulsacion fuera de margen.
 * Entrada: carril y tiempo actual.
 * Salida: void; corta combo, suma fallo y crea efecto visual.
 */
function registrarFallo(lane, now) {
  estado.combo = 0;
  estado.fallos += 1;
  estado.efectos.push({ lane, end: now + 0.08, type: "miss" });
}

/**
 * Reinicia puntuacion, combo, efectos y teclas para una nueva partida/grabacion.
 * Entrada: ninguna.
 * Salida: void; muta estado.
 */
function reiniciarEstadoPartida() {
  estado.efectos = [];
  estado.puntuacion = 0;
  estado.combo = 0;
  estado.maxCombo = 0;
  estado.perfectos = 0;
  estado.oks = 0;
  estado.fallos = 0;
  estado.ultimaPulsacion = Object.fromEntries(CARRILES.map((lane) => [lane, -999]));
  estado.teclas = Object.fromEntries(CARRILES.map((lane) => [lane, false]));
  estado.inicioTecla = Object.fromEntries(CARRILES.map((lane) => [lane, 0]));
  estado.carrilSprite = null;
  estado.spritePulsadoEn = 0;
}

/**
 * Actualiza el mensaje visible/accesible del juego durante un tiempo opcional.
 * Entrada: texto del mensaje y duracion en segundos.
 * Salida: void; muta estado.mensaje y textoEstado.
 */
function ponerMensaje(message, seconds = 0) {
  estado.mensaje = message;
  estado.mensajeHasta = seconds > 0 ? performance.now() + seconds * 1000 : 0;
  if (textoEstado) textoEstado.textContent = message;
}

/**
 * Habilita o deshabilita botones y selectores segun el modo actual.
 * Entrada: ninguna; lee estado.modo.
 * Salida: void; actualiza controles del DOM.
 */
function actualizarControles() {
  const loading = estado.modo === "loading";
  const readyToPlay = estado.modo === "play-ready";
  const readyToRecord = estado.modo === "record-ready";
  const choosingCharacter = estado.modo === "record-select";
  const inRecordFlow = ["record-select", "record-ready", "record"].includes(estado.modo);
  const inPlayFlow = ["play-ready", "play"].includes(estado.modo);
  const inResult = estado.modo === "result";
  const busy = ["play", "record", "loading", "result"].includes(estado.modo);

  botonJugar.disabled = loading || inResult || estado.modo === "play" || inRecordFlow;
  botonArcade.disabled = loading || inResult || estado.modo === "play" || inRecordFlow;
  if (botonGrabar) botonGrabar.disabled = loading || inResult || choosingCharacter || estado.modo === "play" || estado.modo === "record";
  if (selectorChart) selectorChart.disabled = busy || inRecordFlow || inPlayFlow;
  selectorCancion.disabled = busy || (inPlayFlow && estado.tipoPartida === "arcade");
  botonParar.disabled = estado.modo === "menu" || loading;

  botonJugar.textContent = readyToPlay && estado.tipoPartida === "practice" ? "Empezar" : "Práctica";
  botonArcade.textContent = readyToPlay && estado.tipoPartida === "arcade" ? "Empezar arcade" : "Arcade";
  botonGrabar.textContent = readyToRecord ? "Empezar grabación" : "Grabar";
}

/**
 * Calcula el tiempo musical de juego/grabacion.
 * Entrada: timestamp de performance.now opcional.
 * Salida: segundos desde el arranque del modo activo.
 */
function tiempoJuego(nowMs = performance.now()) {
  if (estado.modo !== "play" && estado.modo !== "record") return 0;
  return Math.max(0, (nowMs - estado.inicioEnMs) / 1000);
}

/**
 * Prepara modo jugar cargando chart, reiniciando estado y configurando audio.
 * Entrada: ninguna; usa selectorCancion para elegir audio y chart asociado.
 * Salida: Promise<void>; deja estado.modo en play-ready.
 */
async function prepararJuego(tipo = "practice") {
  const requestId = ++idCargaChart;
  estado.tipoPartida = tipo;
  estado.resultado = null;
  estado.modo = "loading";
  ponerMensaje("Cargando chart...");
  actualizarControles();
  sincronizarChartConCancion();
  const nivel = tipo === "arcade" ? nivelArcadeActual() : null;
  if (nivel) seleccionarCancion(nivel.audio);
  const chartName = nivel
    ? nivel.chart
    : estado.chartGrabado && estado.chartGrabadoCancion === selectorCancion.value
      ? "__recorded__"
      : chartParaCancionSeleccionada();
  const notes = await cargarChart(chartName);
  if (requestId !== idCargaChart) return;
  estado.notas = notes;
  reiniciarEstadoPartida();
  estado.modo = "play-ready";
  ponerMensaje("Pulsa ESPACIO para empezar");
  audio.pause();
  audio.currentTime = 0;
  audio.src = encodeURI(nivel ? nivel.audio : selectorCancion.value);
  actualizarControles();
}

/**
 * Inicia el modo practica con la cancion seleccionada.
 * Entrada: ninguna.
 * Salida: Promise<void>.
 */
function prepararPractica() {
  estado.nivelArcade = 0;
  estado.puntuacionArcade = 0;
  return prepararJuego("practice");
}

/**
 * Inicia arcade desde el primer nivel.
 * Entrada: ninguna.
 * Salida: Promise<void>.
 */
function prepararArcade() {
  estado.nivelArcade = 0;
  estado.puntuacionArcade = 0;
  return prepararJuego("arcade");
}

/**
 * Arranca la partida ya preparada y comienza la reproduccion de audio.
 * Entrada: ninguna.
 * Salida: void; cambia estado.modo a play.
 */
function lanzarJuego() {
  if (estado.modo !== "play-ready") return;
  reiniciarEstadoPartida();
  estado.notas = estado.notas.map((note) => ({ ...note }));
  estado.modo = "countdown";
  estado.countdownInicio = performance.now();
  estado.countdownModoPost = "play";
  ponerMensaje("");
  actualizarControles();
  if (!esMobile() && !document.fullscreenElement) {
    lienzo.requestFullscreen().catch(() => {});
  }
  audio.currentTime = 0;
}

/**
 * Abre el flujo de grabacion y pide elegir personaje.
 * Entrada: ninguna.
 * Salida: void; cambia estado.modo a record-select.
 */
function prepararGrabacion() {
  idCargaChart += 1;
  reiniciarEstadoPartida();
  estado.modo = "record-select";
  estado.grabadas = [];
  estado.personajeGrabacion = null;
  ponerMensaje("Elige personaje con clic");
  botonDescargarChart.disabled = true;
  audio.pause();
  audio.currentTime = 0;
  audio.src = encodeURI(selectorCancion.value);
  actualizarControles();
}

/**
 * Selecciona el personaje que se mostrara durante la grabacion.
 * Entrada: id de personaje ('hombre' o 'mujer').
 * Salida: void; cambia estado.modo a record-ready si es valido.
 */
function seleccionarPersonajeGrabacion(character) {
  if (!Object.prototype.hasOwnProperty.call(NOMBRES_PERSONAJES, character)) return;
  estado.personajeGrabacion = character;
  estado.modo = "record-ready";
  ponerMensaje(`${NOMBRES_PERSONAJES[character]} seleccionado. Pulsa ESPACIO para empezar.`);
  actualizarControles();
}

/**
 * Inicia la grabacion de pulsaciones y reproduce la cancion.
 * Entrada: ninguna.
 * Salida: void; vacia la lista de eventos grabados.
 */
function lanzarGrabacion() {
  if (estado.modo !== "record-ready") return;
  reiniciarEstadoPartida();
  estado.modo = "countdown";
  estado.countdownInicio = performance.now();
  estado.countdownModoPost = "record";
  estado.grabadas = [];
  ponerMensaje("");
  actualizarControles();
  if (!esMobile() && !document.fullscreenElement) {
    lienzo.requestFullscreen().catch(() => {});
  }
  audio.currentTime = 0;
}

/**
 * Detiene audio y vuelve al menu principal.
 * Entrada: ninguna.
 * Salida: void; cambia estado.modo a menu.
 */
function volverAlMenu() {
  idCargaChart += 1;
  audio.pause();
  estado.modo = "menu";
  ponerMensaje("");
  actualizarControles();
}

/**
 * Muestra un mensaje temporal corto al usuario.
 * Entrada: texto y segundos de duracion.
 * Salida: void.
 */
function avisar(message, seconds = 2.2) {
  ponerMensaje(message, seconds);
}

/**
 * Devuelve un nombre de archivo seguro para el chart de la cancion seleccionada.
 * Entrada: selectorCancion.value.
 * Salida: nombre tipo chart_verdolaga.json.
 */
function nombreArchivoChartGrabado() {
  const fileName = (selectorCancion.value.split("/").pop() || "grabado").replace(/\.[^.]+$/, "");
  const songName = fileName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "grabado";

  return `chart_${songName}.json`;
}

/**
 * Obtiene el chart que corresponde a la cancion elegida en el menu.
 * Entrada: opcion seleccionada en selectorCancion.
 * Salida: ruta del chart asociado.
 */
function chartParaCancionSeleccionada() {
  const option = selectorCancion.selectedOptions[0];
  return option?.dataset.chart || nombreArchivoChartGrabado();
}

/**
 * Selecciona una cancion por ruta de audio si existe en el menu.
 * Entrada: ruta de audio.
 * Salida: void; cambia selectorCancion.
 */
function seleccionarCancion(audioSrc) {
  const option = Array.from(selectorCancion.options).find((item) => item.value === audioSrc);
  if (option) selectorCancion.value = audioSrc;
}

/**
 * Devuelve el nivel arcade actual.
 * Entrada: estado.nivelArcade.
 * Salida: objeto de nivel o null.
 */
function nivelArcadeActual() {
  return NIVELES_ARCADE[estado.nivelArcade] || null;
}

/**
 * Sincroniza el selector de chart con la cancion elegida.
 * Entrada: ninguna; lee selectorCancion.
 * Salida: void; cambia selectorChart si existe esa opcion.
 */
function sincronizarChartConCancion() {
  const chartName = chartParaCancionSeleccionada();
  const option = Array.from(selectorChart.options).find((item) => item.value === chartName);
  if (option) selectorChart.value = chartName;
}

/**
 * Descarga la grabacion actual como archivo JSON de chart.
 * Entrada: ninguna; usa estado.grabadas.
 * Salida: void; dispara descarga en el navegador.
 */
function descargarChartGrabado() {
  const notes = entradasGrabadasANotas();
  const blob = new Blob([JSON.stringify({ notes }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreArchivoChartGrabado();
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Convierte la grabacion actual en chart jugable en memoria y la selecciona.
 * Entrada: ninguna; usa estado.grabadas.
 * Salida: void; crea/actualiza la opcion 'Grabacion actual'.
 */
function seleccionarChartGrabado() {
  estado.chartGrabado = { notas: entradasGrabadasANotas() };
  estado.chartGrabadoCancion = selectorCancion.value;
  let option = Array.from(selectorChart.options).find((item) => item.value === "__recorded__");
  if (!option) {
    option = new Option("Grabacion actual", "__recorded__");
    selectorChart.add(option, 0);
  }
  selectorChart.value = "__recorded__";
}

/**
 * Evalua una pulsacion contra la nota mas cercana del mismo carril.
 * Entrada: carril pulsado y tiempo actual de juego.
 * Salida: void; actualiza puntuacion, combo, efectos y hold activo.
 */
function procesarPulsacion(lane, now) {
  if (now - estado.ultimaPulsacion[lane] < ANTIRREBOTE) return;
  estado.ultimaPulsacion[lane] = now;
  const candidates = estado.notas.filter((note) => note.lane === lane && !note.judged);
  if (!candidates.length) {
    registrarFallo(lane, now);
    return;
  }
  const note = candidates.reduce((best, next) =>
    Math.abs(now - next.t) < Math.abs(now - best.t) ? next : best
  );
  const error = Math.abs(now - note.t);

  if (error <= VENTANA_PERFECTO || error <= VENTANA_OK) {
    const perfect = error <= VENTANA_PERFECTO;
    note.judged = true;
    note.hit = true;
    estado.puntuacion += perfect ? PUNTOS_PERFECTO : PUNTOS_OK;
    estado.combo += 1;
    estado.maxCombo = Math.max(estado.maxCombo, estado.combo);
    if (perfect) estado.perfectos += 1;
    else estado.oks += 1;
    estado.efectos.push({ lane, end: now + (perfect ? 0.1 : 0.08), type: perfect ? "perfect" : "ok" });

    if (note.dur > 0) {
      note.holdActive = true;
      note.holdEnd = now + Math.min(note.dur, TIEMPO_HOLD_JUGAR);
      note.holdTickLast = now;
      note.holdStartReal = now;
      note.holdReleaseReal = -1;
    }
  } else {
    registrarFallo(lane, now);
  }
}

/**
 * Cancela o completa un hold cuando se suelta la tecla.
 * Entrada: carril soltado y tiempo actual.
 * Salida: void; puede romper combo si se suelta pronto.
 */
function cancelarHold(lane, now) {
  const note = estado.notas.find((entry) => entry.lane === lane && entry.holdActive);
  if (!note) return;
  note.holdReleaseReal = now;
  if (now < note.holdEnd - 0.05) {
    note.holdActive = false;
    registrarFallo(lane, now);
  } else {
    note.holdActive = false;
  }
}

function presionarLane(lane) {
  const now = tiempoJuego();
  if (estado.teclas[lane]) return;
  estado.teclas[lane] = true;
  estado.inicioTecla[lane] = now;
  estado.carrilSprite = lane;
  estado.spritePulsadoEn = now;

  if (estado.modo === "play") {
    procesarPulsacion(lane, now);
  } else if (estado.modo === "record") {
    estado.grabadas.push({ t: now, lane, dur: 0 });
    botonDescargarChart.disabled = false;
  }
}

function soltarLane(lane) {
  if (!estado.teclas[lane]) return;
  estado.teclas[lane] = false;
  const now = tiempoJuego();
  if (estado.modo === "play") {
    cancelarHold(lane, now);
  } else if (estado.modo === "record") {
    for (let i = estado.grabadas.length - 1; i >= 0; i -= 1) {
      if (estado.grabadas[i].lane === lane) {
        estado.grabadas[i].dur = Math.max(0, now - estado.grabadas[i].t);
        break;
      }
    }
  }
}

/**
 * Actualiza holds, notas falladas y efectos temporales cada frame.
 * Entrada: timestamp de requestAnimationFrame.
 * Salida: void; muta estado de partida.
 */
function actualizarLogica(now) {
  if (estado.modo !== "play") return;
  const t = tiempoJuego(now);
  const tickInterval = 1 / TICKS_HOLD_POR_SEGUNDO;

  for (const note of estado.notas) {
    if (note.holdActive) {
      const held = t - note.holdStartReal;
      if (t - note.holdTickLast >= tickInterval) {
        estado.puntuacion += PUNTOS_TICK_HOLD;
        note.holdTickLast = t;
        if (held >= 0.5) {
          estado.combo += 1;
          estado.maxCombo = Math.max(estado.maxCombo, estado.combo);
        }
      }
      if (t >= note.holdEnd) {
        note.holdReleaseReal = note.holdEnd;
        note.holdActive = false;
      }
    }

    if (!note.judged && t > note.t + VENTANA_OK) {
      note.judged = true;
      registrarFallo(note.lane, t);
    }
  }

  estado.efectos = estado.efectos.filter((effect) => t <= effect.end);

  const todasJuzgadas = estado.notas.length > 0 && estado.notas.every((note) => note.judged && !note.holdActive);
  const ultimaNota = estado.notas.length ? estado.notas[estado.notas.length - 1] : null;
  const pasoFinal = ultimaNota ? t > ultimaNota.t + Math.max(1.2, ultimaNota.dur + 0.6) : audio.ended;
  if (audio.ended || (todasJuzgadas && pasoFinal)) finalizarPartida();
}

/**
 * Cierra la partida y prepara el resultado para practica o arcade.
 * Entrada: ninguna; lee estado.tipoPartida y fallos.
 * Salida: void; cambia a modo result.
 */
function finalizarPartida() {
  audio.pause();
  const superado = estado.fallos <= MAX_FALLOS_ARCADE;
  const nivel = nivelArcadeActual();
  const ultimoNivel = estado.nivelArcade >= NIVELES_ARCADE.length - 1;
  const puntuacionNivel = estado.puntuacion;
  const puntuacionTotal = estado.tipoPartida === "arcade" && superado
    ? estado.puntuacionArcade + puntuacionNivel
    : estado.puntuacionArcade;

  estado.resultado = {
    tipo: estado.tipoPartida,
    superado,
    nivel,
    ultimoNivel,
    fallos: estado.fallos,
    puntuacion: puntuacionNivel,
    puntuacionTotal,
    maxCombo: estado.maxCombo
  };
  if (estado.tipoPartida === "arcade" && superado) {
    estado.puntuacionArcade = puntuacionTotal;
  }
  estado.modo = "result";
  actualizarControles();
}

/**
 * Avanza desde la pantalla de resultado.
 * Entrada: ninguna.
 * Salida: void; prepara siguiente accion.
 */
function continuarTrasResultado() {
  if (!estado.resultado) return;
  if (estado.resultado.tipo === "arcade") {
    if (estado.resultado.superado && !estado.resultado.ultimoNivel) {
      estado.nivelArcade += 1;
      prepararJuego("arcade");
      return;
    }
    if (!estado.resultado.superado) {
      prepararJuego("arcade");
      return;
    }
  }
  volverAlMenu();
}

/**
 * Ajusta el lienzo al tamano CSS y densidad de pixeles del dispositivo.
 * Entrada: ninguna.
 * Salida: void; actualiza lienzo.width/height y transformacion del contexto.
 */
function ajustarLienzoADpr() {
  const rect = lienzo.getBoundingClientRect();
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  const w = Math.round(rect.width * dpr);
  const h = Math.round(rect.height * dpr);
  if (lienzo.width !== w || lienzo.height !== h) {
    lienzo.width = w;
    lienzo.height = h;
  }
  contexto.setTransform(lienzo.width / ANCHO_BASE, 0, 0, lienzo.height / ALTO_BASE, 0, 0);
}

/**
 * Devuelve medidas derivadas para carriles, receptor y perspectiva.
 * Entrada: ninguna; usa ANCHO_BASE y ALTO_BASE.
 * Salida: objeto de configuracion geometrica.
 */
function configuracion() {
  return {
    w: ANCHO_BASE,
    h: ALTO_BASE,
    cx: ANCHO_BASE / 2,
    yFar: 140,
    yHit: 540,
    laneNear: 190,
    laneFar: 78,
    gapNear: 34,
    gapFar: 12,
    floor: 95,
    horizon: 55
  };
}

/**
 * Limita un numero a un rango cerrado.
 * Entrada: valor, minimo y maximo.
 * Salida: numero limitado.
 */
function limitar(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Interpola linealmente entre dos numeros.
 * Entrada: inicio, fin y factor t.
 * Salida: numero interpolado.
 */
function interpolar(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Calcula posicion, ancho y escala de una nota en un carril con perspectiva.
 * Entrada: progreso de viaje e indice de carril.
 * Salida: objeto {x, y, laneW, scale}.
 */
function geometriaCarril(progress, index) {
  const c = configuracion();
  const p = limitar(progress, 0, 1);
  const y = interpolar(c.yHit, c.yFar, p);
  const laneW = interpolar(c.laneNear, c.laneFar, p);
  const gap = interpolar(c.gapNear, c.gapFar, p);
  const total = CARRILES.length * laneW + (CARRILES.length - 1) * gap;
  const start = c.cx - total / 2;
  const x = start + index * (laneW + gap) + laneW / 2;
  const scale = interpolar(1.25, 0.55, p);
  return { x, y, laneW, scale };
}

/**
 * Dibuja un frame completo segun el modo actual y agenda el siguiente.
 * Entrada: timestamp de requestAnimationFrame.
 * Salida: void.
 */
function dibujarFrame(now) {
  ajustarLienzoADpr();
  actualizarLogica(now);
  dibujarFondo();
  if (!["record-select", "record-ready", "record"].includes(estado.modo)) {
    dibujarCarretera();
  }

  const t = tiempoJuego(now);
  if (estado.modo === "menu") {
    dibujarPersonajes(now / 1000);
    dibujarMenu(now / 1000);
  } else if (estado.modo === "loading") {
    dibujarPersonajes(now / 1000);
    dibujarPanelEspera("CARGANDO", "Preparando musica y chart...");
  } else if (estado.modo === "play-ready") {
    dibujarPersonajes(now / 1000);
    const nivel = nivelArcadeActual();
    const title = estado.tipoPartida === "arcade" && nivel ? `${nivel.nombre}: ${nivel.cancion}` : "PRACTICA";
    dibujarPanelEspera(title, "ESPACIO: empezar | ESC: menu");
  } else if (estado.modo === "countdown") {
    if (estado.countdownModoPost === "play") {
      dibujarPersonajes(now / 1000);
    } else {
      dibujarEscenarioGrabacion();
      dibujarPersonajeGrabacion(now / 1000);
    }
    const elapsed = (now - estado.countdownInicio) / 1000;
    if (elapsed >= 3) {
      estado.modo = estado.countdownModoPost;
      estado.inicioEnMs = performance.now();
      audio.play().catch(() => avisar("El navegador bloqueó el audio. Pulsa ESPACIO otra vez."));
    } else {
      dibujarCountdown(elapsed);
    }
  } else if (estado.modo === "record-select") {
    dibujarEscenarioGrabacion();
    dibujarSeleccionPersonaje(now / 1000);
  } else if (estado.modo === "record-ready") {
    dibujarEscenarioGrabacion();
    dibujarPersonajeGrabacion(now / 1000);
    dibujarPanelGrabacionLista();
  } else if (estado.modo === "play") {
    dibujarPersonajes(t, estado.teclas, estado.inicioTecla);
    dibujarBarrasHold(t);
    dibujarReceptores();
    dibujarEfectos(t);
    dibujarNotas(t);
    dibujarHudJuego();
  } else if (estado.modo === "result") {
    dibujarPersonajes(now / 1000);
    dibujarPanelResultado();
  } else if (estado.modo === "record") {
    dibujarEscenarioGrabacion();
    dibujarPersonajeGrabacion(t, estado.teclas, estado.inicioTecla);
    dibujarHudGrabacion(t);
    dibujarMedidoresHoldGrabacion(t);
  }

  dibujarLogosEsquina();
  dibujarMensaje(now);
  requestAnimationFrame(dibujarFrame);
}

/**
 * Dibuja la cuenta atrás (3, 2, 1) antes de empezar.
 * Entrada: tiempo transcurrido en segundos desde el inicio del countdown.
 * Salida: void sobre el lienzo.
 */
function dibujarCountdown(elapsed) {
  const numero = Math.max(1, Math.ceil(3 - elapsed));
  contexto.fillStyle = "rgba(0, 0, 0, 0.3)";
  contexto.fillRect(0, 0, ANCHO_BASE, ALTO_BASE);
  
  const escala = 1 + (1 - ((3 - elapsed) % 1)) * 0.5;
  contexto.save();
  contexto.translate(ANCHO_BASE / 2, ALTO_BASE / 2);
  contexto.scale(escala, escala);
  contexto.font = "bold 200px system-ui, sans-serif";
  contexto.textAlign = "center";
  contexto.textBaseline = "middle";
  contexto.fillStyle = COLORES.accent;
  contexto.fillText(numero, 0, 0);
  contexto.restore();
}

/**
 * Pinta el fondo base de la pantalla.
 * Entrada: ninguna.
 * Salida: void sobre el lienzo.
 */
function dibujarFondo() {
  contexto.fillStyle = COLORES.paper;
  contexto.fillRect(0, 0, ANCHO_BASE, ALTO_BASE);
}

/**
 * Dibuja la carretera en perspectiva y la linea receptora.
 * Entrada: ninguna.
 * Salida: void sobre el lienzo.
 */
function dibujarCarretera() {
  const c = configuracion();
  contexto.fillStyle = COLORES.track;
  trazarPoligono([
    [c.cx - 420, c.yHit + c.floor],
    [c.cx + 420, c.yHit + c.floor],
    [c.cx + 170, c.yFar - c.horizon],
    [c.cx - 170, c.yFar - c.horizon]
  ]);
  contexto.fill();

  for (let i = 0; i < CARRILES.length; i += 1) {
    const near = geometriaCarril(0, i);
    const far = geometriaCarril(1, i);
    contexto.fillStyle = COLORES.lane;
    trazarPoligono([
      [near.x - near.laneW / 2, c.yHit + c.floor],
      [near.x + near.laneW / 2, c.yHit + c.floor],
      [far.x + far.laneW / 2, far.y - c.horizon],
      [far.x - far.laneW / 2, far.y - c.horizon]
    ]);
    contexto.fill();
  }

  contexto.strokeStyle = COLORES.receiver;
  contexto.lineWidth = 6;
  contexto.beginPath();
  contexto.moveTo(c.cx - 450, c.yHit);
  contexto.lineTo(c.cx + 450, c.yHit);
  contexto.stroke();
}

/**
 * Crea un path cerrado a partir de puntos.
 * Entrada: array de coordenadas [x, y].
 * Salida: void; deja el path listo para fill/stroke.
 */
function trazarPoligono(points) {
  contexto.beginPath();
  contexto.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) contexto.lineTo(points[i][0], points[i][1]);
  contexto.closePath();
}

/**
 * Dibuja un panel rectangular comun de la interfaz.
 * Entrada: posicion y tamano.
 * Salida: void sobre el lienzo.
 */
function dibujarPanel(x, y, w, h) {
  contexto.save();
  contexto.shadowColor = "rgba(0,0,0,0.22)";
  contexto.shadowBlur = 16;
  contexto.shadowOffsetY = 8;
  rectanguloRedondeado(x, y, w, h, 8);
  contexto.fillStyle = "#ffffff";
  contexto.fill();
  contexto.shadowColor = "transparent";
  contexto.lineWidth = 3;
  contexto.strokeStyle = COLORES.accent;
  contexto.stroke();
  contexto.restore();
}

/**
 * Define un rectangulo redondeado en el path actual.
 * Entrada: posicion, tamano y radio.
 * Salida: void; no rellena ni traza por si sola.
 */
function rectanguloRedondeado(x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  contexto.beginPath();
  contexto.moveTo(x + radius, y);
  contexto.lineTo(x + w - radius, y);
  contexto.quadraticCurveTo(x + w, y, x + w, y + radius);
  contexto.lineTo(x + w, y + h - radius);
  contexto.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  contexto.lineTo(x + radius, y + h);
  contexto.quadraticCurveTo(x, y + h, x, y + h - radius);
  contexto.lineTo(x, y + radius);
  contexto.quadraticCurveTo(x, y, x + radius, y);
}

/**
 * Dibuja la pantalla de menu principal.
 * Entrada: tiempo en segundos para pequenas animaciones.
 * Salida: void sobre el lienzo.
 */
function dibujarMenu(time) {
  const px = 225;
  const py = 42;
  const pw = 530;
  const ph = 500;
  dibujarPanel(px, py, pw, ph);
  dibujarTitulo(ANCHO_BASE / 2, py + 84, 50);
  textoCentrado("El mejor juego de la Jota", ANCHO_BASE / 2, py + 140, 29, `rgb(${150 + Math.sin(time * 2.8) * 60},35,28)`);

  contexto.fillStyle = COLORES.accent;
  for (let i = 0; i < 7; i += 1) {
    contexto.beginPath();
    contexto.arc(ANCHO_BASE / 2 - 66 + i * 22, py + 185, 5, 0, Math.PI * 2);
    contexto.fill();
  }

  const options = [
    ["P", "Practica", COLORES.accent],
    ["A", "Arcade", "#36964a"],
    ["G", "Grabar chart", COLORES.faint],
    ["ESC", "Menu / parar", "#aa5050"]
  ];
  let y = py + 236;
  for (const [key, label, color] of options) {
    textoCentrado(`[${key}]   ${label}`, ANCHO_BASE / 2, y, 34, color, "700");
    y += 58;
  }
}

/**
 * Dibuja el titulo principal con sombra y subrayado.
 * Entrada: posicion central y tamano de fuente.
 * Salida: void sobre el lienzo.
 */
function dibujarTitulo(x, y, size) {
  const logoJt = imagenes.logos.jt;
  const textoIzquierda = "Jota ";
  const textoDerecha = " Hero Jero";
  const altoLogo = size * 1.05;
  const anchoLogo = logoJt ? logoJt.width * (altoLogo / logoJt.height) : contexto.measureText("Jato").width;
  const separacion = 8;

  contexto.font = `800 ${size}px system-ui, sans-serif`;
  contexto.textAlign = "left";
  contexto.textBaseline = "middle";
  const anchoIzquierda = contexto.measureText(textoIzquierda).width;
  const anchoDerecha = contexto.measureText(textoDerecha).width;
  const anchoTotal = anchoIzquierda + anchoLogo + anchoDerecha + separacion * 2;
  const xInicio = x - anchoTotal / 2;
  const xLogo = xInicio + anchoIzquierda + separacion;
  const xDerecha = xLogo + anchoLogo + separacion;

  contexto.fillStyle = COLORES.accentDark;
  contexto.fillText(textoIzquierda, xInicio + 3, y + 3);
  contexto.fillText(textoDerecha, xDerecha + 3, y + 3);
  contexto.fillStyle = COLORES.accent;
  contexto.fillText(textoIzquierda, xInicio, y);
  contexto.fillText(textoDerecha, xDerecha, y);
  if (logoJt) {
    contexto.drawImage(logoJt, xLogo, y - altoLogo / 2, anchoLogo, altoLogo);
  } else {
    contexto.fillText("Jato", xLogo, y);
  }
  const before = anchoIzquierda + separacion + anchoLogo + separacion + contexto.measureText(" ").width;
  const hero = contexto.measureText("Hero").width;
  contexto.strokeStyle = COLORES.accent;
  contexto.lineWidth = 5;
  contexto.beginPath();
  contexto.moveTo(xInicio + before, y + 3);
  contexto.lineTo(xInicio + before + hero, y + 3);
  contexto.stroke();
}

/**
 * Dibuja el panel de espera antes de jugar o grabar.
 * Entrada: titulo y texto de ayuda.
 * Salida: void sobre el lienzo.
 */
function dibujarPanelEspera(title, hint) {
  dibujarPanel(230, 250, 520, 190);
  textoCentrado(title, ANCHO_BASE / 2, 310, 42, COLORES.accent, "800");
  textoCentrado(hint, ANCHO_BASE / 2, 370, 24, COLORES.text);
}

/**
 * Dibuja el resultado de practica o arcade.
 * Entrada: estado.resultado.
 * Salida: void sobre el lienzo.
 */
function dibujarPanelResultado() {
  const r = estado.resultado;
  if (!r) return;
  const title = r.tipo === "arcade"
    ? r.superado ? r.ultimoNivel ? "RETO SUPERADO" : "NIVEL SUPERADO" : "NIVEL NO SUPERADO"
    : "PRACTICA TERMINADA";
  const hint = r.tipo === "arcade"
    ? r.superado
      ? r.ultimoNivel ? "ESPACIO: menu | ESC: menu" : "ESPACIO: siguiente nivel | ESC: menu"
      : "ESPACIO: repetir nivel | ESC: menu"
    : "ESPACIO: menu | ESC: menu";
  const levelText = r.tipo === "arcade" && r.nivel
    ? r.superado && r.ultimoNivel ? "Has completado los tres niveles" : `${r.nivel.nombre}: ${r.nivel.cancion}`
    : "Modo practica";
  const scoreText = r.tipo === "arcade"
    ? r.superado && r.ultimoNivel
      ? `Puntos totales: ${r.puntuacionTotal}`
      : `Fallos: ${r.fallos}   Puntos totales: ${r.puntuacionTotal}   Nivel: ${r.puntuacion}`
    : `Fallos: ${r.fallos}   Puntos: ${r.puntuacion}   Max combo: ${r.maxCombo}x`;

  dibujarPanel(210, 218, 560, 250);
  textoCentrado(title, ANCHO_BASE / 2, 275, 40, r.superado || r.tipo === "practice" ? COLORES.accent : COLORES.miss, "800");
  textoCentrado(levelText, ANCHO_BASE / 2, 325, 25, COLORES.text, "700");
  textoCentrado(scoreText, ANCHO_BASE / 2, 370, 23, COLORES.text, "700");
  if (r.tipo === "arcade") {
    textoCentrado(`Objetivo: menos de 3 fallos`, ANCHO_BASE / 2, 405, 21, COLORES.faint, "700");
  }
  textoCentrado(hint, ANCHO_BASE / 2, 440, 22, COLORES.text, "700");
}

/**
 * Dibuja los dos personajes principales con la pose sincronizada.
 * Entrada: tiempo, teclas pulsadas y tiempos de inicio opcionales.
 * Salida: void sobre el lienzo.
 */
function dibujarPersonajes(time, keys = null, starts = null) {
  const [leftName, rightName] = poseParaTeclas(keys, starts, time);
  dibujarSprite(leftName, 0, 390, 0.396, false, Math.sin(time * 3) * 5);
  dibujarSprite(rightName, ANCHO_BASE, 390, 0.396, true, -Math.sin(time * 3) * 5);
}

/**
 * Dibuja el fondo propio del modo grabacion/seleccion.
 * Entrada: ninguna.
 * Salida: void sobre el lienzo.
 */
function dibujarEscenarioGrabacion() {
  const grad = contexto.createLinearGradient(0, 0, 0, ALTO_BASE);
  grad.addColorStop(0, "#fff6f8");
  grad.addColorStop(0.58, "#f5f5fb");
  grad.addColorStop(1, "#e4e4ee");
  contexto.fillStyle = grad;
  contexto.fillRect(0, 0, ANCHO_BASE, ALTO_BASE);

  contexto.fillStyle = "rgba(220,30,90,0.08)";
  contexto.beginPath();
  contexto.ellipse(ANCHO_BASE / 2, 545, 270, 46, 0, 0, Math.PI * 2);
  contexto.fill();

  contexto.strokeStyle = "rgba(30,30,40,0.12)";
  contexto.lineWidth = 2;
  contexto.beginPath();
  contexto.moveTo(140, 572);
  contexto.lineTo(840, 572);
  contexto.stroke();
}

/**
 * Devuelve las zonas clicables para elegir personaje.
 * Entrada: ninguna.
 * Salida: array de rectangulos con character, x, y, w, h.
 */
function obtenerRectangulosSeleccionGrabacion() {
  return [
    { character: "hombre", x: 170, y: 152, w: 280, h: 350 },
    { character: "mujer", x: 530, y: 152, w: 280, h: 350 }
  ];
}

/**
 * Dibuja la pantalla para seleccionar personaje de grabacion.
 * Entrada: tiempo en segundos para balanceo visual.
 * Salida: void sobre el lienzo.
 */
function dibujarSeleccionPersonaje(time) {
  textoCentrado("Elige personaje para grabar", ANCHO_BASE / 2, 82, 44, COLORES.accent, "800");
  textoCentrado("Clic sobre un personaje", ANCHO_BASE / 2, 122, 23, COLORES.text, "700");

  for (const rect of obtenerRectangulosSeleccionGrabacion()) {
    dibujarPanel(rect.x, rect.y, rect.w, rect.h);
    const label = NOMBRES_PERSONAJES[rect.character];
    const sprite = rect.character === "hombre" ? "hombre_idle" : "mujer_idle";
    dibujarSpriteCentrado(sprite, rect.x + rect.w / 2, rect.y + 324, 0.28, Math.sin(time * 3) * 4);
    textoCentrado(label, rect.x + rect.w / 2, rect.y + 55, 32, COLORES.accent, "800");
  }
}

/**
 * Dibuja solo el personaje elegido durante grabacion.
 * Entrada: tiempo, teclas y tiempos de inicio opcionales.
 * Salida: void sobre el lienzo.
 */
function dibujarPersonajeGrabacion(time, keys = null, starts = null) {
  const character = estado.personajeGrabacion || "hombre";
  const sprite = poseParaPersonaje(character, keys, starts, time);
  dibujarSpriteCentrado(sprite, ANCHO_BASE / 2, 550, 0.56, Math.sin(time * 3) * 5);
}

/**
 * Dibuja el panel que confirma el personaje elegido.
 * Entrada: ninguna; lee estado.personajeGrabacion.
 * Salida: void sobre el lienzo.
 */
function dibujarPanelGrabacionLista() {
  const name = NOMBRES_PERSONAJES[estado.personajeGrabacion] || "Personaje";
  dibujarPanel(250, 44, 480, 120);
  textoCentrado(`${name} seleccionado`, ANCHO_BASE / 2, 88, 34, COLORES.accent, "800");
  textoCentrado("ESPACIO: empezar | ESC: menu", ANCHO_BASE / 2, 128, 22, COLORES.text, "700");
}

/**
 * Obtiene el sprite correcto para un personaje concreto.
 * Entrada: personaje, teclas, inicios y tiempo.
 * Salida: nombre interno del sprite.
 */
function poseParaPersonaje(character, keys, starts, time) {
  const [hombre, mujer] = poseParaTeclas(keys, starts, time);
  return character === "mujer" ? mujer : hombre;
}

/**
 * Decide la pareja de sprites hombre/mujer segun pulsacion simple u hold.
 * Entrada: teclas pulsadas, tiempos de inicio y tiempo actual.
 * Salida: array [spriteHombre, spriteMujer].
 */
function poseParaTeclas(keys, starts, time) {
  if (!keys) return ["hombre_idle", "mujer_idle"];

  if (starts && keys.L && time - starts.L >= TIEMPO_SPRITE_HOLD) {
    const frame = (Math.floor((time - starts.L) * FPS_SPRITE_HOLD) % 3) + 1;
    return [`hombre_izquierda_hold_${frame}`, `mujer_izquierda_hold_${frame}`];
  }
  if (starts && keys.R && time - starts.R >= TIEMPO_SPRITE_HOLD) {
    const frame = (Math.floor((time - starts.R) * FPS_SPRITE_HOLD) % 3) + 1;
    return [`hombre_derecha_hold_${frame}`, `mujer_derecha_hold_${frame}`];
  }

  const lane = ["L", "R", "U", "D"].find((item) => keys[item]) || estado.carrilSprite;
  if (!lane) return ["hombre_idle", "mujer_idle"];

  const simpleSprites = {
    L: ["hombre_izquierda", "mujer_izquierda"],
    R: ["hombre_derecha", "mujer_derecha"],
    U: ["hombre_arriba", "mujer_arriba"],
    D: ["hombre_abajo", "mujer_abajo"]
  };

  if ((lane === "L" || lane === "R") && keys[lane]) {
    return simpleSprites[lane] || ["hombre_transition", "mujer_transition"];
  }

  if (time - estado.spritePulsadoEn > TIEMPO_SPRITE_SIMPLE) {
    return ["hombre_transition", "mujer_transition"];
  }

  return simpleSprites[lane] || ["hombre_transition", "mujer_transition"];
}

/**
 * Dibuja un sprite alineado a izquierda o derecha por referencia.
 * Entrada: nombre de sprite, posicion, escala vertical, alineacion y ajuste Y.
 * Salida: void sobre el lienzo.
 */
function dibujarSprite(name, xRef, baseY, heightRatio, alignRight, yExtra) {
  const img = imagenes.sprites[name];
  if (!img) return;
  const h = ALTO_BASE * heightRatio;
  const w = img.width * (h / img.height);
  const x = alignRight ? xRef - w : xRef;
  contexto.drawImage(img, x, baseY - h + yExtra, w, h);
}

/**
 * Dibuja un sprite centrado horizontalmente.
 * Entrada: nombre de sprite, centro X, base Y, escala vertical y ajuste Y.
 * Salida: void sobre el lienzo.
 */
function dibujarSpriteCentrado(name, centerX, baseY, heightRatio, yExtra = 0) {
  const img = imagenes.sprites[name];
  if (!img) return;
  const h = ALTO_BASE * heightRatio;
  const w = img.width * (h / img.height);
  contexto.drawImage(img, centerX - w / 2, baseY - h + yExtra, w, h);
}

/**
 * Dibuja las flechas receptoras y su brillo al pulsar.
 * Entrada: ninguna; lee estado.teclas.
 * Salida: void sobre el lienzo.
 */
function dibujarReceptores() {
  for (let i = 0; i < CARRILES.length; i += 1) {
    const lane = CARRILES[i];
    const geo = geometriaCarril(0, i);
    const img = imagenes.arrows[lane];
    if (!img) continue;
    const w = img.width * 1.2;
    const h = img.height * 1.2;
    const x = geo.x - w / 2;
    const y = configuracion().yHit - h / 2 - 12;
    if (estado.teclas[lane]) {
      contexto.fillStyle = "rgba(255,255,255,0.36)";
      contexto.fillRect(x - 8, y - 8, w + 16, h + 16);
    } else {
      contexto.globalAlpha = 0.72;
    }
    contexto.drawImage(img, x, y, w, h);
    contexto.globalAlpha = 1;
  }
}

/**
 * Dibuja las notas que se aproximan y marca visualmente los paseos/hold.
 * Entrada: tiempo actual de juego.
 * Salida: void sobre el lienzo.
 */
function dibujarNotas(now) {
  for (const note of estado.notas) {
    if (note.judged) continue;
    const progress = (note.t - now) / TIEMPO_VIAJE;
    if (progress < -0.05 || progress > 1.25) continue;
    const clamped = limitar(progress, 0, 1);
    const idx = CARRILES.indexOf(note.lane);
    const geo = geometriaCarril(clamped, idx);
    const img = imagenes.arrows[note.lane];
    if (img) {
      const w = img.width * geo.scale;
      const h = img.height * geo.scale;
      if (note.dur >= UMBRAL_HOLD_GRABACION) {
        contexto.fillStyle = "rgba(80,220,120,0.55)";
        rectanguloRedondeado(geo.x - w / 2 - 12, geo.y - h / 2 - 12, w + 24, h + 24, 8);
        contexto.fill();
        contexto.strokeStyle = COLORES.holdFill;
        contexto.lineWidth = 3;
        rectanguloRedondeado(geo.x - w / 2 - 12, geo.y - h / 2 - 12, w + 24, h + 24, 8);
        contexto.stroke();
        textoCentrado("PASEO", geo.x, geo.y - h / 2 - 16, Math.max(14, 18 * geo.scale), "#2a8c42", "800");
      }
      contexto.drawImage(img, geo.x - w / 2, geo.y - h / 2, w, h);
    } else {
      contexto.fillStyle = note.dur >= UMBRAL_HOLD_GRABACION ? "#000000" : COLORES.accent;
      contexto.beginPath();
      contexto.arc(geo.x, geo.y, interpolar(26, 12, clamped), 0, Math.PI * 2);
      contexto.fill();
    }
  }
}

/**
 * Dibuja los efectos de perfecto, ok o fallo sobre los receptores.
 * Entrada: tiempo actual de juego.
 * Salida: void sobre el lienzo.
 */
function dibujarEfectos(now) {
  const colorByType = { perfect: COLORES.perfect, ok: COLORES.ok, miss: COLORES.miss };
  for (const effect of estado.efectos) {
    const idx = CARRILES.indexOf(effect.lane);
    const geo = geometriaCarril(0, idx);
    contexto.fillStyle = hexARgba(colorByType[effect.type] || COLORES.ok, 0.38);
    contexto.strokeStyle = colorByType[effect.type] || COLORES.ok;
    contexto.lineWidth = 3;
    rectanguloRedondeado(geo.x - geo.laneW / 2, configuracion().yHit - 35, geo.laneW, 70, 8);
    contexto.fill();
    contexto.stroke();
  }
}

/**
 * Dibuja la barra de progreso para holds ya activados.
 * Entrada: tiempo actual de juego.
 * Salida: void sobre el lienzo.
 */
function dibujarBarrasHold(now) {
  const barH = (configuracion().yHit - configuracion().yFar) * 0.55;
  for (const note of estado.notas) {
    if (note.dur <= 0 || !note.holdActive) continue;
    const required = Math.max(0.1, note.holdEnd - note.holdStartReal);
    const progress = limitar((now - note.holdStartReal) / required, 0, 1);
    const geo = geometriaCarril(0, CARRILES.indexOf(note.lane));
    const bw = geo.laneW * 0.6;
    const bx = geo.x - bw / 2;
    const by = configuracion().yHit - barH - 50;
    contexto.fillStyle = COLORES.holdBg;
    rectanguloRedondeado(bx, by, bw, barH, 8);
    contexto.fill();
    contexto.fillStyle = progress >= 0.95 ? "#50dc50" : COLORES.holdFill;
    rectanguloRedondeado(bx, by + barH - barH * progress, bw, barH * progress, 8);
    contexto.fill();
    contexto.strokeStyle = "#ffe664";
    contexto.lineWidth = 3;
    rectanguloRedondeado(bx, by, bw, barH, 8);
    contexto.stroke();
    textoCentrado(`${Math.max(0, note.holdEnd - now).toFixed(1)}s`, geo.x, by - 14, 22, "#ffe664", "700");
  }
}

/**
 * Dibuja puntuacion, combo y resumen de juicios durante partida.
 * Entrada: ninguna; lee estado.
 * Salida: void sobre el lienzo.
 */
function dibujarHudJuego() {
  const puntos = estado.tipoPartida === "arcade" ? estado.puntuacionArcade + estado.puntuacion : estado.puntuacion;
  const etiqueta = estado.tipoPartida === "arcade" ? "Puntos totales" : "Puntos";
  textoConSombra(`${etiqueta}: ${puntos}   Combo: ${estado.combo}x`, 18, 30, 34, COLORES.accent, "800");
  textoConSombra(
    `Perfecto: ${estado.perfectos}   OK: ${estado.oks}   Fallos: ${estado.fallos}   Max: ${estado.maxCombo}x`,
    18,
    66,
    24,
    COLORES.text,
    "700"
  );
}

/**
 * Dibuja el HUD del modo grabacion.
 * Entrada: tiempo actual de grabacion.
 * Salida: void sobre el lienzo.
 */
function dibujarHudGrabacion(now) {
  textoConSombra("MODO GRABACION", 18, 30, 34, COLORES.accent, "800");
  textoConSombra("Flechas: grabar | ENTER: terminar | BACKSPACE: borrar | ESC: menu", 18, 64, 22, COLORES.text, "700");
  textoConSombra(`Notas: ${estado.grabadas.length}   Tiempo: ${now.toFixed(2)}s`, 18, 94, 22, COLORES.text, "700");
}

/**
 * Dibuja medidores de duracion mientras se graban holds.
 * Entrada: tiempo actual de grabacion.
 * Salida: void sobre el lienzo.
 */
function dibujarMedidoresHoldGrabacion(now) {
  const startX = ANCHO_BASE / 2 - 210;
  const baseY = 628;
  for (let i = 0; i < CARRILES.length; i += 1) {
    const lane = CARRILES[i];
    const active = estado.teclas[lane];
    const held = active ? now - estado.inicioTecla[lane] : 0;
    const progress = active ? limitar(held / UMBRAL_HOLD_GRABACION, 0, 1) : 0;
    const bw = 88;
    const barH = 76;
    const bx = startX + i * 140;
    const by = baseY - barH;

    contexto.fillStyle = active ? "#3c3214" : "rgba(30,30,40,0.10)";
    rectanguloRedondeado(bx, by, bw, barH, 6);
    contexto.fill();
    if (active) {
      contexto.fillStyle = progress >= 1 ? "#50ff78" : COLORES.holdFill;
      rectanguloRedondeado(bx, by + barH - barH * progress, bw, barH * progress, 6);
      contexto.fill();
    }
    contexto.strokeStyle = active ? "#ffe664" : "rgba(30,30,40,0.28)";
    contexto.lineWidth = 2;
    rectanguloRedondeado(bx, by, bw, barH, 6);
    contexto.stroke();
    textoCentrado(lane, bx + bw / 2, by + 22, 24, active ? "#ffe664" : COLORES.faint, "800");
    textoCentrado(active ? (progress >= 1 ? "HOLD" : `${held.toFixed(1)}s`) : "-", bx + bw / 2, by + 52, 18, active ? "#ffe664" : COLORES.faint, "700");
  }
}

/**
 * Dibuja el logo CF centrado en el hueco inferior del menu.
 * Entrada: ninguna; usa imagenes.logos.cf.
 * Salida: void sobre el lienzo.
 */
function dibujarLogosMenu() {
  const logoCf = imagenes.logos.cf;
  if (!logoCf) return;

  const altoLogo = 62;
  const yCentro = 596;
  const anchoCf = logoCf.width * (altoLogo / logoCf.height);

  contexto.drawImage(logoCf, ANCHO_BASE / 2 - anchoCf / 2, yCentro - altoLogo / 2, anchoCf, altoLogo);
}

/**
 * Dibuja una marca pequena con CF y JT fuera del menu.
 * Entrada: ninguna; lee estado.modo e imagenes.logos.
 * Salida: void sobre el lienzo, sin tapar HUD ni flechas.
 */
function dibujarLogosEsquina() {
  if (estado.modo === "menu") return;
  const logoCf = imagenes.logos.cf;
  const logoJt = imagenes.logos.jt;
  if (!logoCf || !logoJt) return;

  const altoLogo = 30;
  const separacion = 12;
  const margen = 22;
  const anchoCf = logoCf.width * (altoLogo / logoCf.height);
  const anchoJt = logoJt.width * (altoLogo / logoJt.height);
  const anchoTotal = anchoCf + separacion + anchoJt;
  const xInicio = ANCHO_BASE - margen - anchoTotal;
  const y = 18;

  contexto.globalAlpha = 0.84;
  contexto.drawImage(logoCf, xInicio, y, anchoCf, altoLogo);
  contexto.drawImage(logoJt, xInicio + anchoCf + separacion, y, anchoJt, altoLogo);
  contexto.globalAlpha = 1;
}

/**
 * Dibuja el mensaje temporal o de menu en la parte inferior.
 * Entrada: timestamp actual.
 * Salida: void sobre el lienzo.
 */
function dibujarMensaje(now) {
  if (estado.modo === "menu") {
    dibujarLogosMenu();
    return;
  }
  if (["play", "record"].includes(estado.modo)) return;
  if (!estado.mensaje) return;
  if (estado.mensajeHasta && now > estado.mensajeHasta) return;
  const y = 622;
  textoCentrado(estado.mensaje, ANCHO_BASE / 2, y, 22, COLORES.text, "700");
}

/**
 * Dibuja texto centrado con estilo simple.
 * Entrada: texto, posicion, tamano, color y peso.
 * Salida: void sobre el lienzo.
 */
function textoCentrado(text, x, y, size, color, weight = "600") {
  contexto.font = `${weight} ${size}px system-ui, sans-serif`;
  contexto.textAlign = "center";
  contexto.textBaseline = "middle";
  contexto.fillStyle = color;
  contexto.fillText(text, x, y);
}

/**
 * Dibuja texto alineado a izquierda con sombra clara.
 * Entrada: texto, posicion, tamano, color y peso.
 * Salida: void sobre el lienzo.
 */
function textoConSombra(text, x, y, size, color, weight = "600") {
  contexto.font = `${weight} ${size}px system-ui, sans-serif`;
  contexto.textAlign = "left";
  contexto.textBaseline = "middle";
  contexto.fillStyle = "rgba(255,255,255,0.7)";
  contexto.fillText(text, x + 2, y + 2);
  contexto.fillStyle = color;
  contexto.fillText(text, x, y);
}

/**
 * Convierte un color hexadecimal a rgba con alfa.
 * Entrada: color #rrggbb y alfa.
 * Salida: string CSS rgba(...).
 */
function hexARgba(hex, alpha) {
  const n = Number.parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

// Entrada: evento de tecla pulsada. Salida: void; controla menu, juego, grabacion y registro de notas.
window.addEventListener("keydown", (event) => {
  const lane = TECLA_A_CARRIL[event.key];
  if (["Space", "ArrowLeft", "ArrowDown", "ArrowUp", "ArrowRight", "Enter", "Backspace", "Digit1", "Digit2"].includes(event.code)) {
    event.preventDefault();
  }

  if (event.repeat && !lane) return;

  if (event.key === "Escape") {
    volverAlMenu();
    return;
  }
  if (event.key.toLowerCase() === "p" || event.key.toLowerCase() === "j") {
    if (!["play", "record", "record-select", "loading", "result"].includes(estado.modo)) prepararPractica();
    return;
  }
  if (event.key.toLowerCase() === "a") {
    if (!["play", "record", "record-select", "loading", "result"].includes(estado.modo)) prepararArcade();
    return;
  }
  if (event.key.toLowerCase() === "g") {
    if (!["play", "record", "record-select", "loading"].includes(estado.modo)) prepararGrabacion();
    return;
  }
  if (event.key.toLowerCase() === "f") {
    document.fullscreenElement ? document.exitFullscreen() : lienzo.requestFullscreen();
    return;
  }
  if (estado.modo === "record-select") {
    if (event.code === "Digit1" || event.key.toLowerCase() === "h") seleccionarPersonajeGrabacion("hombre");
    if (event.code === "Digit2" || event.key.toLowerCase() === "m") seleccionarPersonajeGrabacion("mujer");
    return;
  }

  if (event.code === "Space") {
    if (estado.modo === "play-ready") lanzarJuego();
    else if (estado.modo === "record-ready") lanzarGrabacion();
    else if (estado.modo === "result") continuarTrasResultado();
    return;
  }

  const now = tiempoJuego();
  if (estado.modo === "record") {
    if (event.key === "Enter") {
      audio.pause();
      seleccionarChartGrabado();
      estado.modo = "record-ready";
      botonDescargarChart.disabled = estado.grabadas.length === 0;
      avisar("Grabacion terminada. Lista para jugar.");
      actualizarControles();
      return;
    }
    if (event.key === "Backspace" && estado.grabadas.length) {
      estado.grabadas.pop();
      botonDescargarChart.disabled = estado.grabadas.length === 0;
      return;
    }
  }

  if (!lane || estado.teclas[lane]) return;
  estado.teclas[lane] = true;
  estado.inicioTecla[lane] = now;
  estado.carrilSprite = lane;
  estado.spritePulsadoEn = now;

  if (estado.modo === "play") {
    procesarPulsacion(lane, now);
  } else if (estado.modo === "record") {
    estado.grabadas.push({ t: now, lane, dur: 0 });
    botonDescargarChart.disabled = false;
  }
});

// Entrada: evento de tecla soltada. Salida: void; libera teclas y cierra duraciones de hold.
window.addEventListener("keyup", (event) => {
  const lane = TECLA_A_CARRIL[event.key];
  if (!lane) return;
  const now = tiempoJuego();
  estado.teclas[lane] = false;
  if (estado.modo === "play") {
    cancelarHold(lane, now);
  } else if (estado.modo === "record") {
    for (let i = estado.grabadas.length - 1; i >= 0; i -= 1) {
      if (estado.grabadas[i].lane === lane) {
        estado.grabadas[i].dur = Math.max(0, now - estado.grabadas[i].t);
        break;
      }
    }
  }
});

// Entrada: clic sobre el lienzo. Salida: void; selecciona personaje si estamos en record-select.
lienzo.addEventListener("click", (event) => {
  if (estado.modo !== "record-select") return;
  const rect = lienzo.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * ANCHO_BASE;
  const y = ((event.clientY - rect.top) / rect.height) * ALTO_BASE;
  const choice = obtenerRectangulosSeleccionGrabacion().find((item) =>
    x >= item.x && x <= item.x + item.w && y >= item.y && y <= item.y + item.h
  );
  if (choice) seleccionarPersonajeGrabacion(choice.character);
});

const botonesTactiles = Array.from(document.querySelectorAll(".mobile-controls [data-lane]"));
for (const boton of botonesTactiles) {
  const lane = boton.dataset.lane;
  boton.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    boton.classList.add("active");
    presionarLane(lane);
    boton.setPointerCapture(event.pointerId);
  });
  boton.addEventListener("pointerup", (event) => {
    event.preventDefault();
    boton.classList.remove("active");
    soltarLane(lane);
    boton.releasePointerCapture(event.pointerId);
  });
  boton.addEventListener("pointercancel", (event) => {
    event.preventDefault();
    boton.classList.remove("active");
    soltarLane(lane);
  });
  boton.addEventListener("pointerleave", (event) => {
    if (event.pressure > 0 || event.buttons === 0) return;
    event.preventDefault();
    boton.classList.remove("active");
    soltarLane(lane);
  });
  boton.addEventListener("contextmenu", (event) => event.preventDefault());
}

// Entrada: clic en Jugar/Empezar. Salida: void; prepara o lanza la partida.
botonJugar.addEventListener("click", () => {
  if (estado.modo === "play-ready" && estado.tipoPartida === "practice") lanzarJuego();
  else prepararPractica();
});
// Entrada: clic en Arcade/Empezar arcade. Salida: prepara o lanza arcade.
botonArcade.addEventListener("click", () => {
  if (estado.modo === "play-ready" && estado.tipoPartida === "arcade") lanzarJuego();
  else prepararArcade();
});
// Entrada: clic en Grabar/Empezar grabacion. Salida: void; prepara o lanza la grabacion.
botonGrabar.addEventListener("click", () => {
  if (estado.modo === "record-ready") lanzarGrabacion();
  else prepararGrabacion();
});
// Entrada: clic en Menu. Salida: void; vuelve al menu principal.
botonParar.addEventListener("click", volverAlMenu);

// Entrada: clic en Descargar chart. Salida: void; descarga la grabacion actual como JSON.
botonDescargarChart.addEventListener("click", descargarChartGrabado);

// Entrada: cambio de chart seleccionado. Salida: void; recarga si el juego estaba preparado.
selectorChart.addEventListener("change", () => {
  if (estado.modo === "play-ready") prepararJuego();
});

// Entrada: cambio de cancion seleccionada. Salida: void; actualiza el audio si procede.
selectorCancion.addEventListener("change", () => {
  sincronizarChartConCancion();
  if (estado.modo === "play-ready") {
    prepararJuego();
  } else if (estado.modo === "record-select" || estado.modo === "record-ready") {
    audio.src = encodeURI(selectorCancion.value);
  }
});

// Entrada: assets cargados. Salida: arranca el bucle principal de dibujo.
cargarAssets().then(() => {
  sincronizarChartConCancion();
  audio.src = encodeURI(selectorCancion.value);
  actualizarControles();
  requestAnimationFrame(dibujarFrame);
});
