# Jota Jato Hero Jero

Juego web de ritmo inspirado en la jota, con modo practica, modo arcade y un modo grabar para crear nuevos charts.

## Como jugar

- Practica: elige una cancion en el selector y pulsa Practica.
- Arcade: pulsa Arcade para jugar tres niveles seguidos:
  1. Redoble
  2. Verdolaga
  3. Gatojotas
- En Arcade pasas de nivel si terminas con menos de 3 fallos.
- Flechas: tocar notas.
- Mantener flecha: completar paseos/holds.
- ESPACIO: empezar o continuar tras un resultado.
- ESC o Menu: volver al menu.

## Modo grabar

El modo grabar se deja para quien quiera clonar el proyecto y anadir canciones propias.

1. Descarga o clona el proyecto en local.
2. Abre `index.html` en el navegador.
3. Pon el archivo `.wav` de la nueva cancion dentro de `Assets`.
4. Anade la cancion al selector de `index.html` con esta forma:

   `<option value="Assets/mi_cancion.wav" data-chart="Assets/chart_mi_cancion.json">mi cancion</option>`

5. Abre el juego, elige esa cancion y pulsa Grabar.
6. Elige personaje.
7. Pulsa ESPACIO para empezar a grabar.
8. Usa las flechas para registrar notas.
9. Manten una flecha para grabar un hold/paseo.
10. Pulsa ENTER para terminar.
11. Pulsa Descargar chart.
12. Guarda o mueve el JSON descargado a `Assets` con el mismo nombre que pusiste en `data-chart`.

El nombre descargado se genera automaticamente desde la cancion, por ejemplo:

- `Assets/redoble.wav` descarga `chart_redoble.json`
- `Assets/gatojotas.wav` descarga `chart_gatojotas.json`

## Archivos principales

- `index.html`: pantalla y controles.
- `styles.css`: estilos.
- `game.js`: logica del juego, practica, arcade y grabacion.
- `Assets`: canciones, charts, flechas y logos.
- `SpriteSheet`: sprites de personajes.
