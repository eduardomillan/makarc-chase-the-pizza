> Abre esta página en [https://eduardomillan.github.io/makarc-chase-the-pizza/](https://eduardomillan.github.io/makarc-chase-the-pizza/)

# Chase the Pizza

Juego de MakeCode Arcade escrito en Python y compatible con bloques. El mono persigue la pizza;
cada pizza da puntos y 3 segundos extra. Un fantasma persigue al mono y hay que evitarlo.

**Cómo se juega:** flechas para mover al mono, **A** para el turbo. Come pizzas antes de que se acabe
el tiempo, esquiva al fantasma (3 vidas) y recoge la pizza dorada y los corazones cuando aparezcan.

## Mejoras

Juego original: el mono persigue la pizza; cada pizza da 1 punto y 3 segundos extra. Hay 8 mejoras.
Los valores de ajuste son constantes del bloque de inicio de `main.py` (ver [Variables](#variables)).

### 1. Enemigo fantasma y vidas
Un fantasma persigue al mono (`enemy.follow`). Si lo toca, se pierde una vida (empiezas con 3,
`START_LIVES`), tiembla la cámara, el fantasma reaparece en el lado opuesto y el mono es
invulnerable 1 s (`INVULNERABLE_MS`) para no perder varias vidas de golpe. Con 0 vidas, fin de partida.

### 2. Dificultad progresiva
Cada 5 pizzas (`PIZZAS_PER_LEVEL`) sube el nivel: el fantasma gana +5 de velocidad
(`ENEMY_SPEED_STEP`, empieza en 25) y se muestra "Nivel N" sobre el mono.
Además, la cuenta atrás **arranca al empezar** (10 s, `START_TIME`); antes solo
empezaba al comer la primera pizza.

### 3. Mono y pizza siempre dentro de la pantalla
`monkey.set_stay_in_screen(True)` impide que el mono se salga. La pizza (y la pizza dorada y el
corazón) reaparece en una posición aleatoria a 8 píxeles como mínimo de cada borde
(`randint(8, scene.screen_width() - 8)`), así que no queda cortada.

### 4. Sonido y efectos
Comer pizza: sonido `ba_ding` y confeti. Subir de nivel: `power_up`. Golpe del fantasma:
`small_crash`, temblor de cámara y efecto de desintegración en el mono.

### 5. Pizza dorada de bonus
Al subir de nivel aparece una pizza dorada (nuevo `SpriteKind.Bonus`) durante 5 s
(`BONUS_SECONDS`). Da +5 puntos (`BONUS_POINTS`) y +6 s de tiempo (el doble de `TIME_PER_PIZZA`);
si no la coges, desaparece. También se añadió una pantalla de presentación con `game.splash`.

### 6. Corazón de vida extra
Cada 7 pizzas (`HEART_EVERY`) aparece un corazón (nuevo `SpriteKind.Heart`) durante 6 s
(`HEART_SECONDS`). Al cogerlo da +1 vida, con tope de 5 (`MAX_LIVES`). Se crea en `spawn_heart()`.

### 7. Turbo con el botón A
Pulsar A da un impulso de velocidad (170 en vez de 100) durante 0,8 s, con estela. Después hay
3 s de espera (`TURBO_COOLDOWN_MS`) antes de poder usarlo otra vez. La velocidad normal se
restaura en `game.on_update`, sin temporizadores en paralelo. La pantalla de presentación avisa: "A = turbo".

### 8. Combo de puntos
Si comes una pizza antes de 3 s (`COMBO_WINDOW_MS`) desde la anterior, el combo sube (x2, x3, máximo
`COMBO_MAX`) y cada pizza da tantos puntos como el combo. Aparece "x2"/"x3" sobre el mono.
Si pasa el tiempo o el fantasma te golpea, el combo vuelve a empezar.

## Variables

Todas están en `main.py`. Los tiempos con sufijo `_MS` están en milisegundos; `*_SECONDS` y
`*_TIME` en segundos; las velocidades en píxeles por segundo.

### Constantes de ajuste
Se escriben en MAYÚSCULAS en el bloque de inicio y no cambian durante la partida. Son lo primero que
hay que tocar para equilibrar el juego. (En el `main.py` que genera MakeCode van precedidas de una lista
de declaraciones `X = 0`: es normal.)

| Constante | Valor | Qué significa |
|---|---|---|
| `START_TIME` | 10 | Segundos de cuenta atrás al empezar la partida. |
| `TIME_PER_PIZZA` | 3 | Segundos que se suman al comer una pizza. La pizza dorada suma el doble. |
| `START_LIVES` | 3 | Vidas con las que empieza el mono. |
| `MAX_LIVES` | 5 | Tope de vidas: con 5, un corazón ya no da más. |
| `ENEMY_START_SPEED` | 25 | Velocidad del fantasma en el nivel 1. |
| `ENEMY_SPEED_STEP` | 5 | Velocidad que gana el fantasma en cada nivel. |
| `PIZZAS_PER_LEVEL` | 5 | Pizzas que hay que comer para subir de nivel (y que salga la pizza dorada). |
| `BONUS_SECONDS` | 5 | Segundos que dura en pantalla la pizza dorada antes de desaparecer. |
| `BONUS_POINTS` | 5 | Puntos que da la pizza dorada. |
| `INVULNERABLE_MS` | 1000 | Tiempo sin perder vidas tras un golpe del fantasma. |
| `HEART_EVERY` | 7 | Cada cuántas pizzas aparece un corazón de vida extra. |
| `HEART_SECONDS` | 6 | Segundos que dura en pantalla el corazón. |
| `BASE_SPEED` | 100 | Velocidad normal del mono. |
| `TURBO_SPEED` | 170 | Velocidad del mono mientras dura el turbo. |
| `TURBO_MS` | 800 | Duración del turbo. |
| `TURBO_COOLDOWN_MS` | 3000 | Espera entre dos turbos, contada desde que se pulsa A. |
| `COMBO_WINDOW_MS` | 3000 | Tiempo máximo entre dos pizzas para mantener el combo. |
| `COMBO_MAX` | 3 | Multiplicador máximo del combo. |

### Variables de estado (globales)
Cambian durante la partida. Los instantes de tiempo se miden con `game.runtime()`
(milisegundos desde que arrancó el juego).

| Variable | Valor inicial | Qué significa |
|---|---|---|
| `pizzas_eaten` | 0 | Pizzas comidas en total. De aquí salen el cambio de nivel (`% PIZZAS_PER_LEVEL`) y el corazón (`% HEART_EVERY`). |
| `level` | 1 | Nivel actual. La velocidad del fantasma es `ENEMY_START_SPEED + (level - 1) * ENEMY_SPEED_STEP`. |
| `combo` | 0 | Multiplicador actual de puntos (de 0 a `COMBO_MAX`). Vuelve a 0 con un golpe del fantasma. |
| `last_pizza_time` | 0 | Instante en que se comió la última pizza; sirve para saber si el combo sigue vivo. |
| `invulnerable_until` | 0 | Instante hasta el que el mono no pierde vidas. Mientras `game.runtime()` sea menor, el fantasma no hace daño. |
| `turbo_until` | 0 | Instante en que termina el turbo en curso. `0` significa que no hay turbo activo. |
| `turbo_ready_at` | 0 | Instante a partir del cual se puede volver a usar el turbo. |

### Sprites
| Variable | Tipo (`SpriteKind`) | Qué es |
|---|---|---|
| `monkey` | `player` | El mono que controla el jugador. |
| `pizza` | `food` | La pizza normal; al comerla cambia de sitio en vez de destruirse. |
| `enemy` | `enemy` | El fantasma que persigue al mono. |
| `golden` | `Bonus` | Pizza dorada. Se crea en `spawn_bonus()` y se destruye sola a los `BONUS_SECONDS`. |
| `heart` | `Heart` | Corazón de vida extra. Se crea en `spawn_heart()` y se destruye solo a los `HEART_SECONDS`. |

MakeCode declara `golden` y `heart` como variables globales (en bloques todas lo son). `Bonus` y `Heart` son tipos propios creados con `SpriteKind.create()`; `player`, `food` y `enemy` son
los de MakeCode. En los manejadores de solape, `sprite` es el mono y `otherSprite` el objeto tocado.

### Funciones y manejadores
Las funciones propias no tienen parámetros (así se convierten bien a bloques) y trabajan con las
variables globales.

| Nombre | Qué hace |
|---|---|
| `place_enemy_far_from_monkey()` | Coloca al fantasma en la esquina opuesta a la del mono. |
| `spawn_bonus()` | Crea la pizza dorada en una posición aleatoria. |
| `spawn_heart()` | Crea el corazón en una posición aleatoria. |
| `on_overlap_food` | Mono toca pizza: combo, puntos, +tiempo, la pizza reaparece, nivel y corazón. |
| `on_overlap_bonus` | Mono toca pizza dorada: `BONUS_POINTS` puntos y tiempo extra. |
| `on_overlap_heart` | Mono toca corazón: +1 vida si no se ha llegado a `MAX_LIVES`. |
| `on_overlap_enemy` | Mono toca fantasma: -1 vida (si no es invulnerable), reinicia el combo. |
| `on_a_pressed` | Botón A: activa el turbo si ha pasado la espera. |
| `on_update` | Cada fotograma: si el turbo ha terminado, devuelve la velocidad normal. |

### Imágenes
Los assets están en `images.g.jres` / `images.g.ts`: `Monkey` (mono), `pizza` (pizza normal),
`ghost` (fantasma) y `golden` (pizza dorada). El corazón se dibuja en línea con `img("""...""")`.

## Notas técnicas
- **El proyecto se programa en Python** y es compatible con bloques. `pxt.json` tiene
  `"preferredEditor": "blocksprj"`: MakeCode lo abre en Bloques y el selector Python/JavaScript
  está disponible.
- **Archivos**: `main.blocks`, `main.ts` y `main.py` los genera MakeCode (se obtuvieron pegando el
  código en un proyecto nuevo, subiéndolo a otro repo y trayendo los archivos aquí). Los tres están
  en `files` de `pxt.json`, junto con `images.g.jres` / `images.g.ts`. MakeCode reescribe `main.py`
  al pasar por bloques (reordena declaraciones y renombra los manejadores, p. ej. `on_on_overlap...`).
  Es normal.
- **Sin bloques grises**: la pizza dorada está en la función `spawn_bonus()`; si se creaba dentro del
  `if` de subida de nivel, MakeCode generaba un bloque de código gris (`let golden: Sprite;`).
- Se evitó: funciones con parámetros de tipo `Sprite`, funciones anidadas en manejadores, `return`
  en manejadores, ternarios y `music.x.play()` (se usa `music.play(music.melody_playable(...), ...)`).
  La invulnerabilidad tras un golpe usa `game.runtime()`.
- **Sonidos en segundo plano:** todos los `music.play` usan `PlaybackMode.IN_BACKGROUND`. Con
  `UNTIL_DONE` el manejador de solape esperaba a que acabase el sonido: el corazón y la pizza dorada
  tardaban ~1 s en desaparecer al tocarlos y, mientras tanto, Arcade no volvía a disparar el solape
  con ese objeto (el mono podía pasar por una pizza sin comerla).
- Compilar: `npm install -g makecode`, luego `mkc build -j` (JS, usado por el simulador),
  `mkc build` (nativo) o `mkc serve` para el simulador local. Comprobar que el programa no sale
  vacío: `grep -c spawn_bonus built/binary.js` debe ser mayor que 0.
- **Verificación:** probado en el simulador el arranque, el movimiento, el fantasma, las vidas, la
  cuenta atrás, el fin de partida y varias pizzas seguidas con combo x3. La subida de nivel y la pizza
  dorada se vieron con una variante temporal de depuración, no jugando una partida completa. No se
  ha comprobado directamente que el mono recoja un corazón ni la velocidad real del turbo.
- Historial de versiones: [CHANGELOG.md](CHANGELOG.md). Bugs, comprobaciones pendientes e ideas:
  [TODO.md](TODO.md).
- Más contexto y lecciones para proyectos futuros: [AGENTS.md](AGENTS.md).

## Usar como extensión

Este repositorio se puede añadir como **extensión** en MakeCode.

* abre [https://arcade.makecode.com/](https://arcade.makecode.com/)
* pulsa **New Project** (Nuevo proyecto)
* pulsa **Extensions** (Extensiones) en el menú del engranaje
* busca **https://github.com/eduardomillan/makarc-chase-the-pizza** e impórtalo

## Editar este proyecto

Para editar este repositorio en MakeCode:

* abre [https://arcade.makecode.com/](https://arcade.makecode.com/)
* pulsa **Import** (Importar) y luego **Import URL** (Importar URL)
* pega **https://github.com/eduardomillan/makarc-chase-the-pizza** y pulsa importar

#### Metadatos (usados para la búsqueda y el renderizado)

* for PXT/arcade
<script src="https://makecode.com/gh-pages-embed.js"></script><script>makeCodeRender("{{ site.makecode.home_url }}", "{{ site.github.owner_name }}/{{ site.github.repository_name }}");</script>
