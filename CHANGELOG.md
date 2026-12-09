# Registro de cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y versiones
[semánticas](https://semver.org/lang/es/). Cada versión tiene un tag `vX.Y.Z` en GitHub y el mismo
valor en `version` de `pxt.json`. Los pendientes y bugs conocidos están en [TODO.md](TODO.md).

Categorías: **Añadido** (funciones nuevas), **Cambiado** (comportamiento o estructura),
**Corregido** (bugs) y **Eliminado**.

## [Sin publicar]

## [0.9.2] - 2026-12-09

### Añadido
- `CHANGELOG.md` y `TODO.md`. El TODO sigue una convención propia (categoría del CHANGELOG +
  prioridad en cada línea), documentada en su cabecera y en la sección 8 de `AGENTS.md`.
- Lista de variables en el README (constantes de ajuste, estado, sprites, funciones y manejadores).

### Cambiado
- El efecto del corazón al cogerlo dura 200 ms en vez de 300 ms (cambio hecho en MakeCode).
- Assets renombrados en MakeCode: `pizza1` → `pizza` y `pizza2` → `golden`.
- `docs/MEJORAS.md` integrado en `README.md`; el README ahora está íntegramente en español.
- Los comentarios de `main.py`, `main.ts` y `main.blocks` apuntan a `README.md` en vez de
  `docs/MEJORAS.md`.
- `AGENTS.md` ampliado con las lecciones de los últimos pulls de MakeCode.

### Corregido
- `main.py` subido por MakeCode seguía con los nombres de assets antiguos (`pizza1`, `pizza2`) y el
  efecto de 300 ms, por lo que no coincidía con `main.ts` ni `main.blocks` y fallaría compilado como
  Python. Sincronizado a mano.

### Eliminado
- `docs/MEJORAS.md` (su contenido está en el README).

## [0.9.1] - 2026-12-09

### Añadido
- **Mejora 6, corazón de vida extra:** cada 7 pizzas aparece un corazón durante 6 s que da +1 vida
  (máximo 5). Nuevo `SpriteKind.Heart`.
- **Mejora 7, turbo con el botón A:** velocidad 170 durante 0,8 s, con 3 s de espera entre usos.
- **Mejora 8, combo de puntos:** pizzas seguidas en menos de 3 s suben el multiplicador hasta x3; un
  golpe del fantasma lo reinicia.
- Pizza, fantasma y pizza dorada pasan a ser assets del proyecto (`pizza1`, `ghost`, `pizza2` en
  `images.g.jres` / `images.g.ts`); el mono ya lo era.

### Corregido
- **Pizzas y corazón no desaparecían al tocarlos:** los 6 `music.play` de los manejadores de solape
  usaban `UNTIL_DONE`; el manejador esperaba a que acabase el sonido, el objeto tardaba ~1 s en
  desaparecer y el mono podía cruzar una pizza sin comerla. Ahora usan `IN_BACKGROUND`.
- MakeCode había cambiado `preferredEditor` a `pyprj` y borrado `version` de `pxt.json`: restaurados
  (`blocksprj` y `0.9.0`, luego `0.9.1`).

## [0.9.0] - 2026-12-09

Primera versión etiquetada. Juego original: el mono persigue la pizza; cada pizza da 1 punto y 3 s
extra, con cuenta atrás.

### Añadido
- **Mejora 1, enemigo fantasma y vidas:** el fantasma persigue al mono; 3 vidas, 1 s de invulnerabilidad
  tras cada golpe, temblor de cámara y reaparición del fantasma en el lado opuesto.
- **Mejora 2, dificultad progresiva:** cada 5 pizzas sube el nivel y el fantasma gana +5 de velocidad.
- **Mejora 4, sonido y efectos:** sonidos al comer, subir de nivel y recibir un golpe; confeti y
  desintegración.
- **Mejora 5, pizza dorada de bonus:** aparece al subir de nivel durante 5 s (+5 puntos, +6 s).
  Nueva pantalla de presentación con `game.splash`.
- `main.blocks` y `main.ts` generados por MakeCode, sin bloques grises, para poder abrir el proyecto
  en Bloques.
- `AGENTS.md` con las reglas del usuario y las lecciones para proyectos futuros.

### Cambiado
- **Mejora 2:** la cuenta atrás arranca al empezar la partida (10 s), no al comer la primera pizza.
- **Mejora 3:** el mono no puede salir de la pantalla y las pizzas reaparecen sin quedar cortadas.
- El juego se escribe en **Python** (`main.py`) y es compatible con bloques de MakeCode Arcade.
- `name` en `pxt.json` pasa de "Chase the Pizza - Eduardo" a `makarc-chase-the-pizza` (igual que el repo).
- `preferredEditor` es `blocksprj`, para que MakeCode abra el proyecto en Bloques.

### Corregido
- `timer.after` no existe en Arcade y la compilación fallaba: sustituido por `game.runtime()` para la
  invulnerabilidad.
- El subtítulo de la pantalla de presentación se cortaba ("fant."): acortado.
- Bloque gris `let golden: Sprite;` en Bloques: la pizza dorada se crea ahora dentro de `spawn_bonus()`.
- Con `blocksprj` y solo `main.py`, el compilador ignoraba el código: "Build OK" pero programa vacío
  (pantalla negra). Se añadieron `main.blocks` y `main.ts` generados por MakeCode.

[Sin publicar]: https://github.com/eduardomillan/makarc-chase-the-pizza/compare/v0.9.2...HEAD
[0.9.2]: https://github.com/eduardomillan/makarc-chase-the-pizza/compare/v0.9.1...v0.9.2
[0.9.1]: https://github.com/eduardomillan/makarc-chase-the-pizza/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/eduardomillan/makarc-chase-the-pizza/releases/tag/v0.9.0
