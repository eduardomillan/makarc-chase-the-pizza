# Mejoras de Chase the Pizza

Juego original: el mono persigue la pizza; cada pizza da 1 punto y 3 segundos extra. Hay 8 mejoras.
Los valores de ajuste están como constantes al principio de `main.py`.

## 1. Enemigo fantasma y vidas
Un fantasma persigue al mono (`enemy.follow`). Si lo toca, se pierde una vida (empiezas con 3,
`START_LIVES`), tiembla la cámara, el fantasma reaparece en el lado opuesto y el mono es
invulnerable 1 s para no perder varias vidas de golpe. Con 0 vidas, fin de partida.

## 2. Dificultad progresiva
Cada 5 pizzas (`PIZZAS_PER_LEVEL`) sube el nivel: el fantasma gana +5 de velocidad
(`ENEMY_SPEED_STEP`, empieza en 25) y se muestra "Nivel N" sobre el mono.
Además, la cuenta atrás ahora **arranca al empezar** (10 s, `START_TIME`); antes solo
empezaba al comer la primera pizza.

## 3. Mono y pizza siempre dentro de la pantalla
`monkey.setStayInScreen(true)` impide que el mono se salga. La pizza reaparece con
`randomPosition`, que tiene en cuenta su tamaño, así que ya no aparece cortada en el borde.

## 4. Sonido y efectos
Comer pizza: sonido `baDing` y confeti. Subir de nivel: `powerUp`. Golpe del fantasma:
`smallCrash`, temblor de cámara y efecto de desintegración en el mono.

## 5. Pizza dorada de bonus
Al subir de nivel aparece una pizza dorada (nuevo `SpriteKind.Bonus`) durante 5 s
(`BONUS_SECONDS`). Da +5 puntos y +6 s de tiempo; si no la coges, desaparece.
También se añadió una pantalla de presentación con `game.splash`.

## 6. Corazón de vida extra
Cada 7 pizzas (`HEART_EVERY`) aparece un corazón (nuevo `SpriteKind.Heart`) durante 6 s
(`HEART_SECONDS`). Al cogerlo da +1 vida, con tope de 5 (`MAX_LIVES`). Se crea en `spawn_heart()`.

## 7. Turbo con el botón A
Pulsar A da un impulso de velocidad (170 en vez de 100) durante 0,8 s, con estela. Después hay
3 s de espera (`TURBO_COOLDOWN_MS`) antes de poder usarlo otra vez. La velocidad normal se
restaura en `game.on_update`, sin temporizadores en paralelo. El splash avisa: "A = turbo".

## 8. Combo de puntos
Si comes una pizza antes de 3 s (`COMBO_WINDOW_MS`) desde la anterior, el combo sube (x2, x3, máximo
`COMBO_MAX`) y cada pizza da tantos puntos como el combo. Aparece "x2"/"x3" sobre el mono.
Si pasa el tiempo o el fantasma te golpea, el combo vuelve a empezar.

## Notas técnicas
- **El proyecto se programa en Python** y es compatible con bloques. `pxt.json` tiene
  `"preferredEditor": "blocksprj"`: MakeCode lo abre en Bloques y el selector Python/JavaScript
  está disponible.
- **Archivos**: `main.blocks`, `main.ts` y `main.py` los genera MakeCode (se obtuvieron pegando el
  código en un proyecto nuevo, subiéndolo a otro repo y trayendo los archivos aquí). Los tres están
  en `files` de `pxt.json`, junto con `images.g.jres` / `images.g.ts` (imagen `Monkey`).
  MakeCode reescribe `main.py` al pasar por bloques: declara las variables globales al final del
  archivo y renombra los manejadores (`on_on_overlap...`). Es normal.
- **Sin bloques grises**: la pizza dorada está en la función `spawn_bonus()`; si se creaba dentro del
  `if` de subida de nivel, MakeCode generaba un bloque de código gris (`let golden: Sprite;`).
- Se evitó: funciones con parámetros de tipo `Sprite`, funciones anidadas en manejadores, `return`
  en manejadores, ternarios y `music.x.play()` (se usa `music.play(music.melody_playable(...), ...)`).
  La invulnerabilidad tras un golpe usa `game.runtime()`.
- Compilar: `npm install -g makecode`, luego `mkc build -j` (JS, usado por el simulador),
  `mkc build` (nativo) o `mkc serve` para el simulador local. Comprobar que el programa no sale
  vacío: `grep -c spawn_bonus built/binary.js` debe ser mayor que 0.
- Probado en el simulador: arranque, movimiento, fantasma, vidas, cuenta atrás y Game Over. La
  subida de nivel y la pizza dorada se probaron solo por compilación, no jugando.
- **Sonidos en segundo plano:** todos los `music.play` usan `PlaybackMode.IN_BACKGROUND`. Con
  `UNTIL_DONE` el manejador de solape esperaba a que acabase el sonido: el corazón y la pizza dorada
  tardaban ~1 s en desaparecer al tocarlos y, mientras tanto, Arcade no volvía a disparar el solape
  con ese objeto (el mono podía pasar por una pizza sin comerla).
- Más contexto y lecciones para proyectos futuros: `AGENTS.md`.
