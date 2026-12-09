@namespace
class SpriteKind:
    Bonus = SpriteKind.create()

# ---------- Constantes de ajuste (ver docs/MEJORAS.md) ----------
START_TIME = 10          # segundos iniciales
TIME_PER_PIZZA = 3       # segundos que se ganan por pizza
START_LIVES = 3
ENEMY_START_SPEED = 25
ENEMY_SPEED_STEP = 5     # aumento de velocidad cada nivel
PIZZAS_PER_LEVEL = 5
BONUS_SECONDS = 5        # segundos que dura la pizza dorada
BONUS_POINTS = 5
INVULNERABLE_MS = 1000   # invulnerabilidad tras un golpe

pizzas_eaten = 0
level = 1
invulnerable_until = 0

# Aparece en la esquina opuesta a la del mono
def place_enemy_far_from_monkey():
    if monkey.x < scene.screen_width() / 2:
        enemy.x = scene.screen_width() - 8
    else:
        enemy.x = 8
    if monkey.y < scene.screen_height() / 2:
        enemy.y = scene.screen_height() - 8
    else:
        enemy.y = 8

# ---------- Eventos ----------
def on_overlap_food(sprite, otherSprite):
    global pizzas_eaten, level
    info.change_score_by(1)
    pizzas_eaten += 1
    # Regla original: +3 s sobre el tiempo restante
    info.start_countdown(info.countdown() + TIME_PER_PIZZA)
    # La pizza reaparece sin quedar cortada por el borde
    otherSprite.set_position(randint(8, scene.screen_width() - 8),
        randint(8, scene.screen_height() - 8))
    music.play(music.melody_playable(music.ba_ding), music.PlaybackMode.UNTIL_DONE)
    otherSprite.start_effect(effects.confetti, 200)
    if pizzas_eaten % PIZZAS_PER_LEVEL == 0:
        # Sube el nivel: el fantasma corre mas
        level += 1
        enemy.follow(monkey, ENEMY_START_SPEED + (level - 1) * ENEMY_SPEED_STEP)
        music.play(music.melody_playable(music.power_up), music.PlaybackMode.UNTIL_DONE)
        monkey.say_text("Nivel " + str(level), 1000, False)
        # Aparece la pizza dorada
        golden = sprites.create(img("""
            . . . . . . 5 5 5 5 . . . . . .
            . . . . . . 5 f f f 5 . . . . .
            . . . . . . 5 5 f f f 5 . . . .
            . . . . . 5 f 5 5 5 f f 5 . . .
            . . . . 5 5 4 4 4 f 5 f f 5 . .
            . . . . 5 4 2 4 4 4 f 5 f f 5 .
            . . . 5 5 2 2 2 4 5 4 f 5 f f 5
            . . . 5 4 4 2 4 4 4 4 4 5 5 5 5
            . . 5 5 5 4 4 4 4 2 4 4 4 5 5 5
            . . 5 4 4 4 4 4 2 2 2 4 4 5 5 5
            . 5 4 2 4 4 5 4 4 2 4 4 5 5 5 f
            . 5 2 2 2 4 4 4 4 4 4 5 5 5 f .
            5 5 4 2 5 4 4 4 5 5 5 f f . . .
            5 4 4 4 4 5 5 f f f f . . . . .
            f 5 5 5 f f f . . . . . . . . .
            f f f f . . . . . . . . . . . .
            """), SpriteKind.Bonus)
        golden.set_position(randint(8, scene.screen_width() - 8),
            randint(8, scene.screen_height() - 8))
        golden.lifespan = BONUS_SECONDS * 1000
        golden.start_effect(effects.halo, BONUS_SECONDS * 1000)
sprites.on_overlap(SpriteKind.player, SpriteKind.food, on_overlap_food)

def on_overlap_bonus(sprite, otherSprite):
    info.change_score_by(BONUS_POINTS)
    info.start_countdown(info.countdown() + TIME_PER_PIZZA * 2)
    music.play(music.melody_playable(music.magic_wand), music.PlaybackMode.UNTIL_DONE)
    otherSprite.destroy(effects.star_field, 300)
sprites.on_overlap(SpriteKind.player, SpriteKind.Bonus, on_overlap_bonus)

def on_overlap_enemy(sprite, otherSprite):
    global invulnerable_until
    # Solo cuenta un golpe si ha pasado el periodo de invulnerabilidad
    if game.runtime() >= invulnerable_until:
        invulnerable_until = game.runtime() + INVULNERABLE_MS
        info.change_life_by(-1)
        music.play(music.melody_playable(music.small_crash), music.PlaybackMode.UNTIL_DONE)
        scene.camera_shake(4, 300)
        place_enemy_far_from_monkey()
        monkey.start_effect(effects.disintegrate, INVULNERABLE_MS)
sprites.on_overlap(SpriteKind.player, SpriteKind.enemy, on_overlap_enemy)

# ---------- Inicio ----------
scene.set_background_color(10)
game.splash("Chase the Pizza", "Huye del fantasma")

monkey = sprites.create(assets.image("""Monkey"""), SpriteKind.player)
controller.move_sprite(monkey)
# El mono no puede salir de la pantalla
monkey.set_stay_in_screen(True)

pizza = sprites.create(img("""
        . . . . . . b b b b . . . . . .
        . . . . . . b 4 4 4 b . . . . .
        . . . . . . b b 4 4 4 b . . . .
        . . . . . b 4 b b b 4 4 b . . .
        . . . . b d 5 5 5 4 b 4 4 b . .
        . . . . b 3 2 3 5 5 4 e 4 4 b .
        . . . b d 2 2 2 5 7 5 4 e 4 4 e
        . . . b 5 3 2 3 5 5 5 5 e e e e
        . . b d 7 5 5 5 3 2 3 5 5 e e e
        . . b 5 5 5 5 5 2 2 2 5 5 d e e
        . b 3 2 3 5 7 5 3 2 3 5 d d e 4
        . b 2 2 2 5 5 5 5 5 5 d d e 4 .
        b d 3 2 d 5 5 5 d d d 4 4 . . .
        b 5 5 5 5 d d 4 4 4 4 . . . . .
        4 d d d 4 4 4 . . . . . . . . .
        4 4 4 4 . . . . . . . . . . . .
        """), SpriteKind.food)
pizza.set_position(randint(8, scene.screen_width() - 8),
    randint(8, scene.screen_height() - 8))

# Fantasma que persigue al mono
enemy = sprites.create(img("""
        . . . . . 1 1 1 1 1 1 . . . . .
        . . . 1 1 1 1 1 1 1 1 1 1 . . .
        . . 1 1 1 1 1 1 1 1 1 1 1 1 . .
        . 1 1 1 f f 1 1 1 1 f f 1 1 1 .
        . 1 1 1 f f 1 1 1 1 f f 1 1 1 .
        . 1 1 1 1 1 1 1 1 1 1 1 1 1 1 .
        . 1 1 1 1 1 1 f f 1 1 1 1 1 1 .
        . 1 1 1 1 1 1 f f 1 1 1 1 1 1 .
        . 1 1 1 1 1 1 1 1 1 1 1 1 1 1 .
        . 1 1 1 1 1 1 1 1 1 1 1 1 1 1 .
        . 1 1 1 1 1 1 1 1 1 1 1 1 1 1 .
        . 1 1 . 1 1 1 . . 1 1 1 . 1 1 .
        . 1 . . . 1 . . . . 1 . . . 1 .
        """), SpriteKind.enemy)
place_enemy_far_from_monkey()
enemy.follow(monkey, ENEMY_START_SPEED)

info.set_score(0)
info.set_life(START_LIVES)
# La cuenta atras arranca desde el principio
info.start_countdown(START_TIME)
