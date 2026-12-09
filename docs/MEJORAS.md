# Mejoras de Chase the Pizza

Juego original: el mono persigue la pizza; cada pizza da 1 punto y 3 segundos extra.
Los valores de ajuste están como constantes al principio de `main.ts` (y `main.py`).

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
- `main.blocks` se ha eliminado (y quitado de `pxt.json`) porque habría quedado desfasado
  respecto a `main.ts`. MakeCode lo regenera al abrir el proyecto; el código ya usa solo
  construcciones convertibles a bloques.
- `main.py` es el equivalente en Python de `main.ts`.
- No he podido compilar ni ejecutar el juego en este entorno (no hay `pxt`/`mkc`): conviene
  abrirlo en https://arcade.makecode.com/ y probarlo antes de publicar.

## Otros cambios
- Nombre del proyecto en `pxt.json`: de "Chase the Pizza - Eduardo" a `makarc-chase-the-pizza`,
  igual que el repositorio.
- Compilar con la CLI de MakeCode: `npm install -g makecode`, luego `mkc build`
  (o `mkc serve` para el simulador local). `built/` y `pxt_modules/` están en `.gitignore`.
