# Jota Jato ~~Hero~~ Jero 🎶

Juego web de ritmo inspirado en la jota, con modo práctica, modo arcade y un modo grabar para crear nuevos charts.

## Novedades de la versión 1.1.0

* Compatibilidad con teléfonos móviles y tablets.
* Controles táctiles integrados.
* Compatible con navegadores de escritorio, Android e iOS.
* Mejora de la experiencia de juego en pantallas táctiles.

## Cómo jugar

### Modo práctica

* Elige una canción en el selector.
* Pulsa **Práctica**.
* Juega la canción seleccionada para aprender los pasos y mejorar tu puntuación.

### Modo arcade

Pulsa **Arcade** para jugar tres niveles seguidos:

1. Redoble
2. Verdolaga
3. Gatojotas

Para avanzar al siguiente nivel debes terminar la canción con menos de 3 fallos.

### Controles

#### Ordenador

* Flecha izquierda ←
* Flecha derecha →
* Flecha arriba ↑
* Flecha abajo ↓
* Mantener pulsada una tecla para completar paseos (holds).
* **ESPACIO**: empezar o continuar tras una pantalla de resultados.
* **ESC**: volver al menú.

#### Teléfonos y tablets

* Botones táctiles en pantalla.
* Mantener pulsado para completar paseos (holds).
* Compatible con dispositivos Android e iOS.

## Modo grabar

El modo grabar está pensado para quienes quieran clonar el proyecto y añadir canciones propias.

### Crear una nueva canción

1. Descarga o clona el proyecto en local.
2. Abre `index.html` en el navegador.
3. Copia el archivo `.wav` de la nueva canción dentro de la carpeta `Assets`.
4. Añade la canción al selector de `index.html` usando esta estructura:

```html
<option value="Assets/mi_cancion.wav" data-chart="Assets/chart_mi_cancion.json">Mi canción</option>
```

5. Abre el juego.
6. Selecciona la nueva canción.
7. Pulsa **Grabar**.
8. Elige personaje.
9. Pulsa **ESPACIO** para comenzar la grabación.
10. Usa las flechas para registrar las notas.
11. Mantén pulsada una flecha para grabar un paseo (hold).
12. Pulsa **ENTER** para finalizar.
13. Pulsa **Descargar chart**.
14. Guarda el JSON descargado dentro de la carpeta `Assets`.

### Ejemplos

El nombre del chart se genera automáticamente a partir del nombre de la canción:

* `Assets/redoble.wav` → `chart_redoble.json`
* `Assets/gatojotas.wav` → `chart_gatojotas.json`
* `Assets/verdolaga.wav` → `chart_verdolaga.json`

## Estructura del proyecto

```text
/
├── index.html
├── styles.css
├── game.js
├── Assets/
│   ├── canciones .wav
│   ├── charts .json
│   ├── flechas
│   └── logotipos
└── SpriteSheet/
    └── personajes y animaciones
```

## Archivos principales

* `index.html` → pantalla principal y controles.
* `styles.css` → estilos de la interfaz.
* `game.js` → lógica del juego, práctica, arcade y grabación.
* `Assets` → canciones, charts, flechas y logotipos.
* `SpriteSheet` → sprites y animaciones de los personajes.

## Tecnologías utilizadas

* HTML5
* CSS3
* JavaScript Vanilla
* Audio WAV
* JSON para los charts musicales

## Proyecto educativo

Proyecto desarrollado como iniciativa educativa y cultural para acercar la programación, el desarrollo de videojuegos y la música tradicional a nuevos públicos mediante tecnologías web abiertas.

## Créditos

Desarrollado en el Circular FAB de Jarandilla de la Vera como proyecto experimental de programación, cultura popular y creación de videojuegos inspirados en la jota tradicional.
