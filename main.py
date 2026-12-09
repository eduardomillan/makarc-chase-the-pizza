@namespace
class SpriteKind:
    Bonus = SpriteKind.create()

# ---------- Constantes de ajuste (ver docs/MEJORAS.md) ----------
START_TIME = 10
TIME_PER_PIZZA = 3
START_LIVES = 3
ENEMY_START_SPEED = 25
ENEMY_SPEED_STEP = 5
PIZZAS_PER_LEVEL = 5
BONUS_SECONDS = 5
BONUS_POINTS = 5

pizzas_eaten = 0
level = 1
invulnerable = False

def random_position(sprite: Sprite):
    sprite.set_position(randint(sprite.width / 2, scene.screen_width() - sprite.width / 2),
        randint(sprite.height / 2, scene.screen_height() - sprite.height / 2))

def place_enemy_far_from_monkey():
    enemy.x = scene.screen_width() - 8 if monkey.x < scene.screen_width() / 2 else 8
    enemy.y = scene.screen_height() - 8 if monkey.y < scene.screen_height() / 2 else 8

def spawn_bonus():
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
    random_position(golden)
    golden.lifespan = BONUS_SECONDS * 1000
    golden.start_effect(effects.halo, BONUS_SECONDS * 1000)

# ---------- Inicio ----------
scene.set_background_color(10)
game.splash("Chase the Pizza", "Come pizzas, huye del fantasma")

monkey = sprites.create(assets.image("""Monkey"""), SpriteKind.player)
controller.move_sprite(monkey)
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
random_position(pizza)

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
info.start_countdown(START_TIME)

# ---------- Eventos ----------
def on_overlap_food(sprite, otherSprite):
    global pizzas_eaten, level
    info.change_score_by(1)
    pizzas_eaten += 1
    info.start_countdown(info.countdown() + TIME_PER_PIZZA)
    random_position(otherSprite)
    music.ba_ding.play()
    otherSprite.start_effect(effects.confetti, 200)
    if pizzas_eaten % PIZZAS_PER_LEVEL == 0:
        level += 1
        enemy.follow(monkey, ENEMY_START_SPEED + (level - 1) * ENEMY_SPEED_STEP)
        music.power_up.play()
        monkey.say_text("Nivel " + str(level), 1000, False)
        spawn_bonus()
sprites.on_overlap(SpriteKind.player, SpriteKind.food, on_overlap_food)

def on_overlap_bonus(sprite, otherSprite):
    info.change_score_by(BONUS_POINTS)
    info.start_countdown(info.countdown() + TIME_PER_PIZZA * 2)
    music.magic_wand.play()
    otherSprite.destroy(effects.star_field, 300)
sprites.on_overlap(SpriteKind.player, SpriteKind.Bonus, on_overlap_bonus)

def on_overlap_enemy(sprite, otherSprite):
    global invulnerable
    if invulnerable:
        return
    invulnerable = True
    info.change_life_by(-1)
    music.small_crash.play()
    scene.camera_shake(4, 300)
    place_enemy_far_from_monkey()
    monkey.start_effect(effects.disintegrate, 1000)
    def end_invulnerable():
        global invulnerable
        pause(1000)
        invulnerable = False
    control.run_in_parallel(end_invulnerable)
sprites.on_overlap(SpriteKind.player, SpriteKind.enemy, on_overlap_enemy)
