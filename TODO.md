# Pendientes

Bugs, comprobaciones, ideas y cambios pendientes. Lo ya hecho está en [CHANGELOG.md](CHANGELOG.md).
Este archivo sigue las convenciones de la sección siguiente, pensadas para que cada pendiente pase al
CHANGELOG sin reescribirlo.

## Convenciones de este archivo

No existe un estándar para los TODO (el CHANGELOG sí tiene [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)),
así que usamos una convención propia y sencilla, alineada con el CHANGELOG:

```
- [ ] [Categoría] (prioridad) **Título corto.** Detalle: qué pasa, cómo comprobarlo o cómo podría hacerse.
```

1. **Casilla:** `[ ]` pendiente, `[x]` hecho.
2. **Categoría**, la misma que tendrá en el CHANGELOG:
   - `[Añadido]`: función nueva.
   - `[Cambiado]`: cambia algo que ya existe (comportamiento, estructura, proceso).
   - `[Corregido]`: bug.
   - `[Eliminado]`: se quita algo.
   - `[Verificar]`: comprobación pendiente. **No va al CHANGELOG** si sale bien (se marca `[x]` y se
     borra); si falla, la línea pasa a `[Corregido]`.
3. **Prioridad:** `(alta)` rompe el juego o puede hacer perder trabajo; `(media)` conviene hacerlo
   pronto; `(baja)` cosmético o idea. Son propuestas: se ajustan cuando se decida el orden.
4. **Orden:** dentro de cada sección, de mayor a menor prioridad.
5. **Al terminar:** marcar `[x]`, copiar el título y el detalle al CHANGELOG bajo *Sin publicar*, en
   la categoría de la etiqueta, y borrar la línea de aquí.
6. **Origen:** en "Nuevas funcionalidades", las **pedidas por el usuario** van antes que las **ideas**
   (propuestas sin decidir, no compromisos).

Ejemplo: esta línea del TODO

```
- [x] [Corregido] (alta) **Pizzas y corazón no desaparecían.** Los sonidos bloqueaban el manejador de solape.
```

queda en el CHANGELOG, bajo `### Corregido`, como:

```
- **Pizzas y corazón no desaparecían.** Los sonidos bloqueaban el manejador de solape.
```

## Bugs conocidos y manías de MakeCode

- [ ] [Corregido] (alta) **MakeCode cambia `pxt.json` al guardar.** Pasó dos veces: `preferredEditor`
  vuelve a `pyprj` y se borra `version`. Tras cada pull de MakeCode, revisar
  `git diff <anterior> HEAD -- pxt.json` y restaurar. Falta averiguar si se puede evitar.
- [ ] [Corregido] (alta) **`main.py` subido por MakeCode puede quedar desactualizado** respecto a
  `main.ts` (pasó en `815bf14`: nombres de assets y un número). Tras cada pull, comparar `main.py` con
  `main.ts`.
- [ ] [Corregido] (baja) **`mkc build` nativo falla con `no magic`** si `preferredEditor` es `pyprj`
  (problema de la CLI de MakeCode, no del código). Solo afecta a las pruebas locales con `pyprj`; con
  `blocksprj` compila.
- [ ] [Corregido] (baja) **Comentario suelto en `main.py`.** En el `main.py` generado por MakeCode, el
  comentario de varias líneas de las constantes ("multiplicador máximo") sale como un bloque de texto
  al principio del archivo. Es cosmético.

## Por verificar (no se ha podido comprobar)

- [ ] [Verificar] (media) **Que el mono recoge el corazón** (+1 vida, tope de 5) jugando; solo se vio
  que aparece. Usa el mismo mecanismo que la pizza dorada, ya arreglado.
- [ ] [Verificar] (media) **Velocidad real del turbo** (170 frente a 100) y que vuelve a 100 al
  terminar; solo se comprobó que no rompe el juego.
- [ ] [Verificar] (media) **Una partida completa** subiendo de nivel y recogiendo la pizza dorada; se
  vio solo con una variante temporal de depuración.
- [ ] [Verificar] (media) **Los bloques de las mejoras 6-8 se ven bien en el editor de MakeCode**
  (solo se comprobó que `main.blocks` no tiene bloques grises).
- [ ] [Verificar] (baja) **Si la pizza, el corazón o la pizza dorada pueden aparecer encima del mono o
  del fantasma** (la posición es aleatoria y no lo evita). No se ha probado ni se sabe si es un
  problema.

## Nuevas funcionalidades

### Pedidas por el usuario

- [ ] [Añadido] (media) **El mono recupera el cuerpo al recuperar vidas.** Hoy, al golpearlo el
  fantasma, solo hay un efecto de desintegración temporal (`effects.disintegrate`, 1 s). Lo pedido:
  que el mono se vaya **desvaneciendo** con cada vida que pierde y **recuperando el cuerpo** poco a
  poco con cada vida que gana (corazón). Cómo podría hacerse: Arcade no tiene transparencia por
  sprite, así que habría que dibujar versiones del mono cada vez más "borradas" (p. ej. 3 imágenes:
  entero, medio, casi desvanecido) y cambiar la imagen según `info.life()`. Cuidar que siga siendo
  compatible con bloques (bloque "set image", sin funciones con parámetros `Sprite`) y que
  `START_LIVES`/`MAX_LIVES` (3 y 5) tengan una imagen que les corresponda.
- [ ] [Añadido] (media) **Botón B: van apareciendo fantasmas nuevos poco a poco, si es posible de
  distinto color.** Cómo podría hacerse: `controller.B.on_event(...)` que inicia la aparición de un
  fantasma cada pocos segundos (con un tope), cada uno con `follow` al mono y su propio color (imagen
  del fantasma con otra paleta, como asset nuevo o con `image.replace`; comprobar que se convierte a
  bloques). Los nuevos fantasmas son `SpriteKind.enemy`, así que el manejador de golpes ya los cubre,
  pero `place_enemy_far_from_monkey()` hoy mueve solo el fantasma original. Preguntas abiertas: ¿qué
  gana el jugador por pulsar B (más puntos, bonus de tiempo…)?, ¿cuántos fantasmas como máximo?, ¿se
  pueden desactivar o se acaban al terminar un tiempo?

### Ideas (sin decidir)

- [ ] [Añadido] (baja) **Récord guardado.** Mostrar la mejor puntuación y conservarla entre partidas
  (`info.high_score()` o `settings`).
- [ ] [Añadido] (baja) **Pantalla de fin de partida** con mensaje propio (puntos, nivel alcanzado).
- [ ] [Añadido] (baja) **Escudo.** Objeto temporal que protege del fantasma.
- [ ] [Añadido] (baja) **Música de fondo** y cambio de fondo según el nivel.

## Cambios y mejoras técnicas

- [ ] [Añadido] (media) **Crear una Release `v0.9.2` en GitHub** para que el workflow
  `makecode-release.yml` genere los `.uf2` (D51, F4 y Raspberry Pi). Hoy hay tags, pero no Release ni
  binarios.
- [ ] [Añadido] (media) **Script de comprobación tras cada pull de MakeCode:** `pxt.json` (`name`,
  `version`, `preferredEditor`), 0 bloques grises, `main.py` coherente con `main.ts`, y compilación en
  JS y nativa.
- [ ] [Verificar] (baja) **Probar el juego en el navegador real con MakeCode.** Hasta ahora solo en el
  simulador local con Chromium headless; `arcade.makecode.com/#github:` exige iniciar sesión.
