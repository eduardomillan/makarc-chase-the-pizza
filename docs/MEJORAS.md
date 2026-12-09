# Mejoras de Chase the Pizza

Juego original: el mono persigue la pizza; cada pizza da 1 punto y 3 segundos extra.
Los valores de ajuste están como constantes al principio de `main.ts`  (`main.py`).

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

## Notas técnicas
- **El proyecto se programa en Python**: `main.py` es la única fuente (`main.ts` y `main.blocks`
  se han eliminado; MakeCode los regenera). `pxt.json` tiene `"preferredEditor": "pyprj"`,
  que hace que MakeCode abra el proyecto en el editor de Python.
- **Compatible con bloques**: solo se usan construcciones que MakeCode Arcade convierte a bloques.
  Se evitó: funciones con parámetros de tipo `Sprite`, funciones anidadas dentro de manejadores,
  `return` dentro de manejadores, el operador ternario (`a if c else b`) y `music.x.play()`
  (se usa `music.play(music.melody_playable(...), ...)`). La invulnerabilidad tras un golpe usa
  `game.runtime()` en lugar de temporizadores en paralelo.
- Compilar: `npm install -g makecode`, luego `mkc build -j` (JS, usado por el simulador) o
  `mkc serve` para el simulador local. Con `pyprj`, `mkc build` nativo falla en la CLI
  (`no magic`) aunque el código es válido; compila con `preferredEditor` en `blocksprj`.
- Probado en el simulador (arranque, movimiento, fantasma, vidas, cuenta atrás, Game Over).
  La conversión a bloques no se ha podido verificar aquí: abre el proyecto en
  https://arcade.makecode.com y cambia a Bloques para comprobarlo.
