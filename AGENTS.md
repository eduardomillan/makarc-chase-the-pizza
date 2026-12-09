# AGENTS.md — Guía para agentes en proyectos MakeCode Arcade

Este repo (`makarc-chase-the-pizza`) es la **base para futuros proyectos** de MakeCode Arcade del
usuario. Aquí está lo acordado y lo aprendido, para no repetir errores. Idioma de trabajo: **español**.

## 1. Reglas del usuario (no negociables)

1. **Se programa en Python** (`main.py`), y el código **debe ser compatible con bloques** de MakeCode
   Arcade: cualquier construcción que no se convierta a bloque (bloque gris de código) es un defecto.
2. Toda mejora o cambio se **documenta en `README.md`** (secciones *Mejoras*, *Variables* y *Notas técnicas*;
   antes estaba en `docs/MEJORAS.md`, ya integrado). Si se añade o cambia una variable, constante, función
   o manejador de `main.py`, actualizar también la sección *Variables* del README.
   Cada cambio se anota además en `CHANGELOG.md` (bajo *Sin publicar*) y los bugs, comprobaciones
   pendientes e ideas se llevan en `TODO.md`, ambos con las convenciones de la **sección 8**.
3. **Commit y push solo cuando el usuario lo pida.** No hacer push por iniciativa propia.
4. El **nombre del proyecto** (`name` en `pxt.json`) debe coincidir con el nombre del repo.
5. `preferredEditor` en `pxt.json` es `"blocksprj"` (el usuario lo quiere abriendo en Bloques).
6. Sin atribuciones en mensajes de commit.
7. Informar con honestidad de lo que NO se ha podido verificar (p. ej. la conversión a bloques).

## 2. Stack y comandos

- Herramienta: CLI de MakeCode, `npm install -g makecode` (comando `mkc`). Target `arcade` v4.1.33.
- `mkc build -j` → compila a JavaScript (lo que usa el simulador).
- `mkc build` → compilación nativa (genera `built/n3/binary.hex`).
- `mkc serve --port 7777` → simulador local en http://localhost:7777.
- `built/`, `pxt_modules/` y similares están en `.gitignore`.
- **Cuidado:** `pkill -f "mkc serve"` mata tu propia shell porque el comando contiene ese texto.
  Usa `pkill -f "[m]kc serve"` en una llamada aparte, o lanza `mkc serve` con `nohup ... &`.

## 3. Archivos del proyecto y `preferredEditor` (lección clave)

`preferredEditor` indica en qué editor abre el proyecto MakeCode: `blocksprj` = Bloques,
`pyprj` = Python, `tsprj` = JavaScript.

**Trampa descubierta:** con `blocksprj` y **solo `main.py`** (sin `main.blocks` ni `main.ts`) el
compilador **ignora `main.py`**. `mkc build` dice "Build OK" pero el programa sale **vacío** (pantalla
negra en el simulador). Es un falso positivo. Para comprobar que el código se compila de verdad:
`grep -c "<función_tuya>" built/binary.js` debe ser > 0.

Reglas derivadas:
- Con `blocksprj`, el repo debe contener **`main.blocks` + `main.ts` + `main.py`**, y los tres
  listados en `files` de `pxt.json`. Esos archivos **los genera MakeCode** (no se escriben a mano).
- Con `pyprj`, basta `main.py`: `mkc build -j` compila bien. El `mkc build` nativo falló con
  `no magic` con `pyprj` (problema de la CLI, no del código).
- No añadir a `files` un `main.blocks` que no exista: `mkc build` falla con `ENOENT`.
- No poner `main.ts`/`main.blocks` en `.gitignore`: son archivos del proyecto que MakeCode
  regenera y sube a GitHub al guardar.
- Si falta `main.blocks`, MakeCode **no muestra el selector Blocks/Python/JavaScript**.

### Cómo obtener `main.blocks` correcto
No se puede generar de forma fiable a mano ni desde la CLI. Procedimiento que funcionó:
1. En arcade.makecode.com: **New Project** → cambiar a **Python** → pegar `main.py`.
2. Pulsar **Blocks** y comprobar que no hay bloques grises.
3. Subir a un repo de GitHub aparte con el icono de GitHub (**Create repository**), p. ej.
   `makarc-chase-the-pizza-2`.
4. Clonarlo (`git clone`) y traer a este repo `main.blocks`, `main.ts`, `main.py` y la lista `files`
   de `pxt.json`. Revisar `grep -o 'type="[^"]*"' main.blocks | sort | uniq -c`: no debe aparecer
   `typescript_statement` (= bloque gris).
5. Conservar o recoger `images.g.jres` / `images.g.ts` (si el proyecto nuevo no tiene el asset,
   usar el de este repo; el dibujo puede diferir) y recompilar.

MakeCode **reescribe `main.py`** al pasar por bloques (reordena declaraciones, cambia nombres
`on_overlap` → `on_on_overlap`…). La versión generada por MakeCode es la que manda en `blocksprj`.

### MakeCode cambia `pxt.json` al guardar (¡revisar tras cada pull de MakeCode!)
Al subir cambios desde MakeCode (icono de GitHub) ocurrió esto sin que nadie lo pidiera:
- **`preferredEditor` volvió a `"pyprj"`** (al editar en el editor de Python). El usuario quiere
  `"blocksprj"`. Con `pyprj`, `mkc build` nativo falla con `no magic`.
- **Desapareció `"version": "0.9.0"`**, de modo que el tag `v0.9.0` ya no coincidía con `pxt.json`.
Después de cada `git pull` de cambios hechos desde MakeCode: `git diff <anterior> HEAD -- pxt.json`,
restaurar `preferredEditor` y `version`, y recompilar. Para versionar: campo `version` en semver
(`0.9.0`) + tag anotado `v0.9.0`. El workflow `makecode-release.yml` solo corre al crear una Release.

### Editar `main.py` a mano no basta con `blocksprj`
Con `blocksprj` MakeCode considera fuente `main.blocks`; `main.ts`/`main.py` se regeneran desde
ellos y `mkc` compila `main.ts`. Si se cambia solo `main.py`, **los cambios no se compilan y MakeCode
los perderá**. Tras cambiar el juego en `main.py`: pegarlo en MakeCode (proyecto nuevo o el del repo),
comprobar bloques, y traer de vuelta `main.blocks` + `main.ts` + `main.py`. Mientras tanto, para probar
en local el `main.py` nuevo, poner `pyprj` **temporalmente** y volver a `blocksprj` antes de commitear.

## 4. Código Python compatible con bloques

Usar (confirmado en el código fuente de la librería con `//% block` / `blockId`):
- Manejadores a nivel de módulo: `sprites.on_overlap(...)` con `def` de primer nivel.
- Variables globales con `global x` dentro de los manejadores que las asignan.
- `info.set_life/change_life_by`, `info.start_countdown(info.countdown() + n)`, `game.splash(t, s)`,
  `sprite.follow(otro, vel)`, `set_stay_in_screen(True)`, `sprite.say_text(txt, ms, False)`,
  `sprite.lifespan = ms`, `sprite.start_effect(...)`, `scene.camera_shake(...)`,
  `sprite.destroy(efecto, ms)`, `game.runtime()`.
- Sonido: `music.play(music.melody_playable(music.ba_ding), music.PlaybackMode.UNTIL_DONE)`.
- Tipos de sprite propios: `@namespace class SpriteKind: Bonus = SpriteKind.create()`.
- Funciones propias **sin parámetros** (`def place_enemy_far_from_monkey():`), que acceden a globales.
- Posiciones aleatorias con enteros: `randint(8, scene.screen_width() - 8)`.
- Constantes como variables globales en MAYÚSCULAS al inicio (se convierten en bloques "set").

Evitar (no se convierten bien a bloques):
- **Nunca usar `music.play(..., UNTIL_DONE)` dentro de un manejador de solape** (`on_overlap`): Arcade
  ejecuta el manejador en paralelo y mantiene la pareja de sprites marcada como "ya solapando" hasta
  que el manejador termina. Con `UNTIL_DONE` los objetos tocados (corazón, pizza dorada) tardan ~1 s en
  desaparecer y el mono puede cruzar una pizza sin comerla. Usar
  `music.PlaybackMode.IN_BACKGROUND`, y hacer `destroy`/`set_position` cuanto antes. En general:
  manejadores de solape cortos y sin esperas (`pause`, sonidos bloqueantes).
- Funciones con parámetros de tipo `Sprite` (los bloques solo admiten número/texto/booleano/array).
- `def` anidados dentro de manejadores, `lambda`.
- `return` dentro de manejadores, operador ternario `a if c else b` → usar `if/else`.
- `music.x.play()` → usar `music.play(...)`.
- `timer.after(...)` (no existe en Arcade core) → usar `game.runtime()` o `control.run_in_parallel`
  solo si es imprescindible.
- **Variable asignada por primera vez dentro de un `if`**: pxt-py la declara antes como
  `let x: Tipo;`, que se muestra como bloque gris (`typescript_statement`). Solución: mover esa
  creación a una función propia (`def spawn_bonus():`) para que la primera asignación esté al
  nivel superior de la función.
- `global x` para una variable que no existe a nivel de módulo → error `No binding found for global variable`.
- **Imágenes: usar `img("""...""")` en línea** en vez de `assets.image("""Monkey""")`. Un `main.py`
  que referencia un asset solo funciona si existen `images.g.jres`/`images.g.ts`; al pegarlo en un
  proyecto nuevo el asset falta (el bloque queda con la imagen `null`).

## 5. Cómo verificar (sin navegador del usuario)

- La extensión Claude in Chrome puede no estar conectada. Alternativa: Chromium headless +
  CDP con Node (`node --experimental-websocket script.mjs`): abrir `http://localhost:7777`, pulsar
  `z` (botón A) para pasar el splash, mantener flechas, y `Page.captureScreenshot`.
- Con `--virtual-time-budget` y `--screenshot` solo se ve el primer pantallazo (splash).
- `https://arcade.makecode.com/#github:usuario/repo` exige iniciar sesión en GitHub: no hacerlo.
  Inyectar un proyecto con `postMessage` (`controller=1`) no funcionó.
- Si la pantalla del simulador sale negra: probable programa vacío (ver sección 3), no un fallo del juego.
- **`game.on_update` se ejecuta también durante `game.splash`**: si el manejador usa sprites que aún
  no existen (p. ej. `monkey`), el juego se queda en el splash sin cerrarlo. Guardar el acceso
  con `if monkey:` solo en código de depuración; el código final no debe tocar sprites ahí hasta que
  existan.
- Un subtítulo largo en `game.splash` se desplaza y se corta ("A = turl"): máximo ~17 caracteres.
- Para probar lógica sin jugar: variante temporal de `main.py` que llama a los manejadores desde
  `on_update` (p. ej. `on_overlap_food(monkey, pizza)` cada 700 ms, con `HEART_EVERY` bajo) y
  capturas de pantalla. **Restaurar el `main.py` real** después (guardar copia antes).
- Poner una pizza justo delante del mono dentro del manejador de solape no sirve para probar: el
  mono la rebasaba sin volver a disparar el evento.
- Antes de compilar, mirar `git diff --stat`: una vez `main.py` apareció sobrescrito con 2 bytes
  ("En") por una edición externa y se perdieron cambios sin commitear. Commitear a menudo en local.

## 6. Historial de lo hablado (cronología)

1. **Petición inicial:** añadir 5 mejoras al juego y documentarlas. Juego original: el mono persigue
   una pizza, +1 punto y +3 s por pizza, con cuenta atrás.
2. **Mejoras implementadas** (ver `README.md`): fantasma enemigo + 3 vidas; niveles cada 5
   pizzas con fantasma más rápido y cuenta atrás desde el inicio; mono y pizza dentro de pantalla;
   sonidos y efectos; pizza dorada de bonus (+5 puntos, +6 s) y pantalla de presentación.
3. **Commit y push + instalar toolchain:** `npm install -g makecode`; `mkc build` falló con
   `timer.after` (no existe) → se cambió por `control.run_in_parallel` y luego por `game.runtime()`.
4. **Nombre del proyecto:** estaba como "Chase the Pizza - Eduardo"; se cambió a
   `makarc-chase-the-pizza` (igual que el repo).
5. **Probar en simulador:** `mkc serve`; Chromium headless + CDP. Se vio el splash cortado
   ("fant.") y se acortó el subtítulo.
6. **Cómo verlo el usuario:** http://localhost:7777, MakeCode → Import URL del repo, o GitHub Pages.
7. **Requisito:** programar en **Python** compatible con **bloques** → se reescribió `main.py` como
   única fuente, se eliminaron `main.ts`/`main.blocks`, y se quitaron construcciones no convertibles.
8. **`preferredEditor`:** el usuario preguntó qué hace; se cambió a `pyprj` y luego, a petición, a
   `blocksprj`. Pregunta de si `main.ts`/`main.blocks` van al `.gitignore` → no (ver sección 3).
9. **Galería de MakeCode:** el push no actualiza la galería; hay que hacer Pull o reimportar.
10. **Faltaba `main.blocks` y el selector de bloques:** se propuso pegar el código en un proyecto
    nuevo, comprobar bloques y subirlo a `makarc-chase-the-pizza-2`. Al revisarlo: todo se
    convertía salvo un bloque gris (`let golden: Sprite;`) → se movió la pizza dorada a
    `spawn_bonus()`.
11. **Falta el asset del mono** al pegar `main.py` en un proyecto nuevo → para pegar código sin
    assets conviene `img("""...""")` en línea. El proyecto final conserva `assets.image("""Monkey""")`
    con `images.g.jres`/`images.g.ts`, como lo genera MakeCode.
12. **Descubierto:** `blocksprj` + solo `main.py` compila a un programa vacío (ver sección 3) y dejó
    `master` vacío por un momento. **Resuelto:** el usuario pegó el código corregido en el proyecto
    nuevo, MakeCode generó `main.blocks`/`main.ts`/`main.py` sin bloques grises, se trajeron a este
    repo con `images.g.*`, y se comprobó compilación (JS y nativa) y simulador.
13. **Este `AGENTS.md`:** pedido por el usuario para reutilizar el conocimiento en proyectos futuros.
14. **Etiqueta `v0.9.0`:** `pxt.json` con `"version": "0.9.0"` y tag anotado subidos. Se explicó el
    workflow de release (solo al crear una Release; compila `.uf2` para D51, F4 y Raspberry Pi).
15. **Pull desde MakeCode** (`d766a31`): imágenes como assets (`pizza1`, `ghost`, `pizza2`), 0 bloques
    grises, pero MakeCode puso `pyprj` y borró `version` → corregido y documentado arriba.
16. **Tres mejoras nuevas** pedidas por el usuario (simples y típicas del género): corazón de vida
    extra, turbo con A y combo de puntos (ver `README.md`, mejoras 6-8). Escritas en `main.py`; falta
    regenerar `main.blocks`/`main.ts` desde MakeCode. El usuario los subió desde MakeCode
    (`ecc3066`, 0 bloques grises, el botón A es el bloque `keyonevent`).
17. **Fallo detectado por el usuario:** corazón y pizzas no desaparecían al pasar el mono. Causa:
    `music.play(UNTIL_DONE)` en los manejadores de solape (ver sección 4). Corregido a
    `IN_BACKGROUND` editando de forma coherente `main.py`, `main.ts` y `main.blocks` (el valor del
    campo `playbackMode` en el XML); verificado en el simulador con pizzas consecutivas.
18. **Etiqueta `v0.9.1`:** se subió `"version": "0.9.1"` en `pxt.json` (commit "Versión 0.9.1") y el tag
    anotado. Regla: el commit del tag lleva el mismo `version` que el tag.
19. **Documentación unificada:** `docs/MEJORAS.md` se integró en `README.md` (y se borró `docs/`), con una
    lista de variables (constantes, estado, sprites, funciones y manejadores). Los comentarios de
    `main.py`/`main.ts`/`main.blocks` que citaban `docs/MEJORAS.md` ahora citan `README.md` (editados los
    tres de forma coherente).
20. **Pull desde MakeCode** (`815bf14`, "Less time to dissapear heart. Fix assets names"): el usuario renombró
    los assets (`pizza1`→`pizza`, `pizza2`→`golden`) y acortó el efecto del corazón (300→200 ms).
    `main.blocks` y `main.ts` quedaron bien, pero **`main.py` salió desactualizado** (seguía con
    `pizza1`/`pizza2`/300: compilarlo con `pyprj` fallaría por assets inexistentes). Se sincronizó a mano
    con `main.ts`. `pxt.json` esta vez no cambió. Lección: tras cada pull de MakeCode, comparar
    `main.py` con `main.ts` (nombres de assets, números) y no fiarse de que el py esté al día.
21. **`CHANGELOG.md` y `TODO.md`:** pedidos por el usuario para llevar el registro de cambios (formato Keep a
    Changelog, versiones con tag) y los bugs, nuevas funciones y cambios pendientes. Al sacar una versión:
    mover *Sin publicar* a la nueva versión, subir `version` en `pxt.json` y crear el tag.
22. **Convención del TODO:** el usuario preguntó si los TODO tienen convenciones como el CHANGELOG (no hay
    estándar). Se definió una propia, alineada con el CHANGELOG, para enseñarla al alumnado: etiqueta de
    categoría + prioridad en cada línea (sección 8). Se anotaron además dos mejoras pedidas: el mono
    recupera el cuerpo al ganar vidas y el botón B que va añadiendo fantasmas de colores.
23. **Etiqueta `v0.9.2`:** primera versión sacada con el procedimiento de la sección 8 (`[Sin publicar]` →
    `[0.9.2]`, `version` 0.9.2 en `pxt.json`, tag anotado). Incluye los cambios de MakeCode (assets, corazón
    200 ms) y la documentación unificada.

## 7. Checklist para un proyecto nuevo basado en este

1. Copiar el repo, cambiar `name` en `pxt.json` al nombre del repo nuevo y actualizar el README.
2. Escribir el juego en `main.py` con las reglas de la sección 4 e imágenes en línea.
3. Probar con `pyprj` + `mkc build -j` y `grep` en `built/binary.js`; ejecutar en el simulador.
4. Generar `main.blocks`/`main.ts` con MakeCode (sección 3), verificar que no hay bloques grises,
   y dejar `preferredEditor` en `blocksprj` con los tres archivos listados en `files`.
5. Copiar `CHANGELOG.md` y `TODO.md` como plantilla (sección 8): vaciar las entradas del juego anterior y
   dejar las convenciones.
6. Documentar en el `README.md` (mejoras + lista de variables) y commitear/pushear solo cuando el usuario lo pida.

## 8. Convenciones de CHANGELOG y TODO (reutilizables en otros proyectos)

El usuario las quiere también como material para enseñar al alumnado: **mantenerlas tal cual** y
referenciarlas desde otros proyectos (`makarc-chase-the-pizza` es la plantilla).

### CHANGELOG.md
- Estándar real: [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) + versiones
  [semánticas](https://semver.org/lang/es/) (`0.9.1`). Versiones de la más nueva a la más antigua.
- Categorías (en español): **Añadido**, **Cambiado**, **Corregido**, **Eliminado**.
- Los cambios en curso van en `## [Sin publicar]`. Al sacar versión: renombrarlo a `## [X.Y.Z] - AAAA-MM-DD`,
  abrir un `[Sin publicar]` vacío, subir `version` en `pxt.json` (el commit del tag lleva ese valor) y
  crear el tag anotado `vX.Y.Z`.
- Al final, enlaces de comparación entre tags (`compare/vA...vB`).

### TODO.md
- **No hay estándar para los TODO** (solo costumbres: listas `- [ ]` en Markdown, el formato `todo.txt`,
  etiquetas `TODO`/`FIXME` en comentarios, o Issues de GitHub). Usamos una convención propia, alineada
  con el CHANGELOG para que cada pendiente pase a él sin reescribirlo:

  `- [ ] [Categoría] (prioridad) **Título corto.** Detalle.`

- Categoría = la del CHANGELOG (`[Añadido]`, `[Cambiado]`, `[Corregido]`, `[Eliminado]`) más
  `[Verificar]` para comprobaciones pendientes (si salen bien se marcan y se borran; si fallan pasan a
  `[Corregido]`).
- Prioridad: `(alta)` rompe el juego o hace perder trabajo, `(media)`, `(baja)` cosmético o idea.
  Las asigna el agente como propuesta; el usuario las ajusta.
- Orden: dentro de cada sección, de mayor a menor prioridad. Secciones: bugs, por verificar, nuevas
  funcionalidades (primero las **pedidas por el usuario**, luego las **ideas** sin decidir) y cambios
  técnicos.
- Al terminar un pendiente: `[x]`, copiarlo al CHANGELOG bajo *Sin publicar* en su categoría y borrarlo
  del TODO. Detalle completo y ejemplo en la cabecera de `TODO.md`.
- Las peticiones del usuario ("anota esto en el TODO") se apuntan con su categoría y prioridad, con
  cómo podrían hacerse y las preguntas abiertas, **sin implementarlas** hasta que lo pida.
