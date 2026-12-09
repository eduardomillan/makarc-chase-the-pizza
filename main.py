@namespace
class SpriteKind:
    Bonus = SpriteKind.create()
    Heart = SpriteKind.create()
"""

multiplicador maximo

"""
# Mejora 6: corazon de vida extra, temporal
def spawn_heart():
    global heart
    heart = sprites.create(img("""
            . 2 2 . . 2 2 .
            2 1 2 2 2 2 2 2
            2 2 2 2 2 2 2 2
            2 2 2 2 2 2 2 2
            . 2 2 2 2 2 2 .
            . . 2 2 2 2 . .
            . . . 2 2 . . .
            . . . . . . . .
            """),
        SpriteKind.Heart)
    heart.set_position(randint(8, scene.screen_width() - 8),
        randint(8, scene.screen_height() - 8))
    heart.lifespan = HEART_SECONDS * 1000
    heart.start_effect(effects.hearts, HEART_SECONDS * 1000)
# Mejora 7: turbo con el boton A (con tiempo de espera entre usos)

def on_a_pressed():
    global turbo_until, turbo_ready_at
    if game.runtime() >= turbo_ready_at:
        turbo_until = game.runtime() + TURBO_MS
        turbo_ready_at = game.runtime() + TURBO_COOLDOWN_MS
        controller.move_sprite(monkey, TURBO_SPEED, TURBO_SPEED)
        monkey.start_effect(effects.trail, TURBO_MS)
        music.play(music.melody_playable(music.jump_up),
            music.PlaybackMode.IN_BACKGROUND)
controller.A.on_event(ControllerButtonEvent.PRESSED, on_a_pressed)

def on_on_overlap(sprite, otherSprite):
    if info.life() < MAX_LIVES:
        info.change_life_by(1)
    music.play(music.melody_playable(music.power_up),
        music.PlaybackMode.IN_BACKGROUND)
    otherSprite.destroy(effects.hearts, 300)
sprites.on_overlap(SpriteKind.player, SpriteKind.Heart, on_on_overlap)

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

def on_on_overlap2(sprite2, otherSprite2):
    info.change_score_by(BONUS_POINTS)
    info.start_countdown(info.countdown() + TIME_PER_PIZZA * 2)
    music.play(music.melody_playable(music.magic_wand),
        music.PlaybackMode.IN_BACKGROUND)
    otherSprite2.destroy(effects.star_field, 300)
sprites.on_overlap(SpriteKind.player, SpriteKind.Bonus, on_on_overlap2)

# Pizza dorada: bonus temporal
def spawn_bonus():
    global golden
    golden = sprites.create(assets.image("""
        pizza2
        """), SpriteKind.Bonus)
    golden.set_position(randint(8, scene.screen_width() - 8),
        randint(8, scene.screen_height() - 8))
    golden.lifespan = BONUS_SECONDS * 1000
    golden.start_effect(effects.halo, BONUS_SECONDS * 1000)
# ---------- Eventos ----------

def on_on_overlap3(sprite3, otherSprite3):
    global combo, last_pizza_time, pizzas_eaten, level
    # Mejora 8: combo. Pizzas seguidas dentro de la ventana suben el multiplicador
    if game.runtime() - last_pizza_time <= COMBO_WINDOW_MS:
        combo += 1
        if combo > COMBO_MAX:
            combo = COMBO_MAX
    else:
        combo = 1
    last_pizza_time = game.runtime()
    info.change_score_by(combo)
    if combo > 1:
        monkey.say_text("x" + ("" + str(combo)), 600, False)
    pizzas_eaten += 1
    # Regla original: +3 s sobre el tiempo restante
    info.start_countdown(info.countdown() + TIME_PER_PIZZA)
    # La pizza reaparece sin quedar cortada por el borde
    otherSprite3.set_position(randint(8, scene.screen_width() - 8),
        randint(8, scene.screen_height() - 8))
    music.play(music.melody_playable(music.ba_ding),
        music.PlaybackMode.IN_BACKGROUND)
    otherSprite3.start_effect(effects.confetti, 200)
    if pizzas_eaten % PIZZAS_PER_LEVEL == 0:
        # Sube el nivel: el fantasma corre mas
        level += 1
        enemy.follow(monkey, ENEMY_START_SPEED + (level - 1) * ENEMY_SPEED_STEP)
        music.play(music.melody_playable(music.power_up),
            music.PlaybackMode.IN_BACKGROUND)
        monkey.say_text("Nivel " + ("" + str(level)), 1000, False)
        # Aparece la pizza dorada
        spawn_bonus()
    if pizzas_eaten % HEART_EVERY == 0:
        spawn_heart()
sprites.on_overlap(SpriteKind.player, SpriteKind.food, on_on_overlap3)

def on_on_overlap4(sprite4, otherSprite4):
    global invulnerable_until, combo
    # Solo cuenta un golpe si ha pasado el periodo de invulnerabilidad
    if game.runtime() >= invulnerable_until:
        invulnerable_until = game.runtime() + INVULNERABLE_MS
        combo = 0
        info.change_life_by(-1)
        music.play(music.melody_playable(music.small_crash),
            music.PlaybackMode.IN_BACKGROUND)
        scene.camera_shake(4, 300)
        place_enemy_far_from_monkey()
        monkey.start_effect(effects.disintegrate, INVULNERABLE_MS)
sprites.on_overlap(SpriteKind.player, SpriteKind.enemy, on_on_overlap4)

invulnerable_until = 0
pizzas_eaten = 0
combo = 0
last_pizza_time = 0
golden: Sprite = None
turbo_until = 0
turbo_ready_at = 0
heart: Sprite = None
enemy: Sprite = None
monkey: Sprite = None
level = 0
COMBO_MAX = 0
COMBO_WINDOW_MS = 0
TURBO_COOLDOWN_MS = 0
TURBO_MS = 0
TURBO_SPEED = 0
HEART_SECONDS = 0
HEART_EVERY = 0
INVULNERABLE_MS = 0
BONUS_POINTS = 0
BONUS_SECONDS = 0
PIZZAS_PER_LEVEL = 0
ENEMY_SPEED_STEP = 0
ENEMY_START_SPEED = 0
MAX_LIVES = 0
TIME_PER_PIZZA = 0
# ---------- Constantes de ajuste (ver docs/MEJORAS.md) ----------
START_TIME = 10
# segundos iniciales
TIME_PER_PIZZA = 3
# segundos que se ganan por pizza
START_LIVES = 3
MAX_LIVES = 5
# tope de vidas con los corazones
ENEMY_START_SPEED = 25
ENEMY_SPEED_STEP = 5
# aumento de velocidad cada nivel
PIZZAS_PER_LEVEL = 5
BONUS_SECONDS = 5
# segundos que dura la pizza dorada
BONUS_POINTS = 5
INVULNERABLE_MS = 1000
# invulnerabilidad tras un golpe
HEART_EVERY = 7
# un corazon de vida extra cada N pizzas
HEART_SECONDS = 6
# segundos que dura el corazon
BASE_SPEED = 100
# velocidad normal del mono
TURBO_SPEED = 170
# velocidad con turbo (boton A)
TURBO_MS = 800
# duracion del turbo
TURBO_COOLDOWN_MS = 3000
# espera entre turbos
COMBO_WINDOW_MS = 3000
# tiempo maximo entre pizzas para mantener el combo
COMBO_MAX = 3
level = 1
# ---------- Inicio ----------
scene.set_background_color(10)
game.splash("Chase the Pizza", "Huye! A = turbo")
monkey = sprites.create(assets.image("""
    Monkey
    """), SpriteKind.player)
controller.move_sprite(monkey, BASE_SPEED, BASE_SPEED)
# El mono no puede salir de la pantalla
monkey.set_stay_in_screen(True)
pizza = sprites.create(assets.image("""
    pizza1
    """), SpriteKind.food)
pizza.set_position(randint(8, scene.screen_width() - 8),
    randint(8, scene.screen_height() - 8))
# Fantasma que persigue al mono
enemy = sprites.create(assets.image("""
    ghost
    """), SpriteKind.enemy)
place_enemy_far_from_monkey()
enemy.follow(monkey, ENEMY_START_SPEED)
info.set_score(0)
info.set_life(START_LIVES)
# La cuenta atras arranca desde el principio
info.start_countdown(START_TIME)

def on_on_update():
    global turbo_until
    # Cuando acaba el turbo, vuelve la velocidad normal
    if turbo_until > 0 and game.runtime() >= turbo_until:
        turbo_until = 0
        controller.move_sprite(monkey, BASE_SPEED, BASE_SPEED)
game.on_update(on_on_update)
