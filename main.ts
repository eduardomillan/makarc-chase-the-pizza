namespace SpriteKind {
    export const Bonus = SpriteKind.create()
    export const Heart = SpriteKind.create()
}
/**
 * multiplicador maximo
 */
// Mejora 6: corazon de vida extra, temporal
function spawn_heart () {
    heart = sprites.create(img`
        . 2 2 . . 2 2 . 
        2 1 2 2 2 2 2 2 
        2 2 2 2 2 2 2 2 
        2 2 2 2 2 2 2 2 
        . 2 2 2 2 2 2 . 
        . . 2 2 2 2 . . 
        . . . 2 2 . . . 
        . . . . . . . . 
        `, SpriteKind.Heart)
    heart.setPosition(randint(8, scene.screenWidth() - 8), randint(8, scene.screenHeight() - 8))
    heart.lifespan = HEART_SECONDS * 1000
    heart.startEffect(effects.hearts, HEART_SECONDS * 1000)
}
// Mejora 7: turbo con el boton A (con tiempo de espera entre usos)
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (game.runtime() >= turbo_ready_at) {
        turbo_until = game.runtime() + TURBO_MS
        turbo_ready_at = game.runtime() + TURBO_COOLDOWN_MS
        controller.moveSprite(monkey, TURBO_SPEED, TURBO_SPEED)
        monkey.startEffect(effects.trail, TURBO_MS)
        music.play(music.melodyPlayable(music.jumpUp), music.PlaybackMode.InBackground)
    }
})
sprites.onOverlap(SpriteKind.Player, SpriteKind.Heart, function (sprite, otherSprite) {
    if (info.life() < MAX_LIVES) {
        info.changeLifeBy(1)
    }
    music.play(music.melodyPlayable(music.powerUp), music.PlaybackMode.InBackground)
    otherSprite.destroy(effects.hearts, 300)
})
// Aparece en la esquina opuesta a la del mono
function place_enemy_far_from_monkey () {
    if (monkey.x < scene.screenWidth() / 2) {
        enemy.x = scene.screenWidth() - 8
    } else {
        enemy.x = 8
    }
    if (monkey.y < scene.screenHeight() / 2) {
        enemy.y = scene.screenHeight() - 8
    } else {
        enemy.y = 8
    }
}
sprites.onOverlap(SpriteKind.Player, SpriteKind.Bonus, function (sprite, otherSprite) {
    info.changeScoreBy(BONUS_POINTS)
    info.startCountdown(info.countdown() + TIME_PER_PIZZA * 2)
    music.play(music.melodyPlayable(music.magicWand), music.PlaybackMode.InBackground)
    otherSprite.destroy(effects.starField, 300)
})
// Pizza dorada: bonus temporal
function spawn_bonus () {
    golden = sprites.create(assets.image`pizza2`, SpriteKind.Bonus)
    golden.setPosition(randint(8, scene.screenWidth() - 8), randint(8, scene.screenHeight() - 8))
    golden.lifespan = BONUS_SECONDS * 1000
    golden.startEffect(effects.halo, BONUS_SECONDS * 1000)
}
// ---------- Eventos ----------
sprites.onOverlap(SpriteKind.Player, SpriteKind.Food, function (sprite, otherSprite) {
    // Mejora 8: combo. Pizzas seguidas dentro de la ventana suben el multiplicador
    if (game.runtime() - last_pizza_time <= COMBO_WINDOW_MS) {
        combo += 1
        if (combo > COMBO_MAX) {
            combo = COMBO_MAX
        }
    } else {
        combo = 1
    }
    last_pizza_time = game.runtime()
    info.changeScoreBy(combo)
    if (combo > 1) {
        monkey.sayText("x" + ("" + combo), 600, false)
    }
    pizzas_eaten += 1
    // Regla original: +3 s sobre el tiempo restante
    info.startCountdown(info.countdown() + TIME_PER_PIZZA)
    // La pizza reaparece sin quedar cortada por el borde
    otherSprite.setPosition(randint(8, scene.screenWidth() - 8), randint(8, scene.screenHeight() - 8))
    music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.InBackground)
    otherSprite.startEffect(effects.confetti, 200)
    if (pizzas_eaten % PIZZAS_PER_LEVEL == 0) {
        // Sube el nivel: el fantasma corre mas
        level += 1
        enemy.follow(monkey, ENEMY_START_SPEED + (level - 1) * ENEMY_SPEED_STEP)
        music.play(music.melodyPlayable(music.powerUp), music.PlaybackMode.InBackground)
        monkey.sayText("Nivel " + ("" + level), 1000, false)
        // Aparece la pizza dorada
        spawn_bonus()
    }
    if (pizzas_eaten % HEART_EVERY == 0) {
        spawn_heart()
    }
})
sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (sprite, otherSprite) {
    // Solo cuenta un golpe si ha pasado el periodo de invulnerabilidad
    if (game.runtime() >= invulnerable_until) {
        invulnerable_until = game.runtime() + INVULNERABLE_MS
        combo = 0
        info.changeLifeBy(-1)
        music.play(music.melodyPlayable(music.smallCrash), music.PlaybackMode.InBackground)
        scene.cameraShake(4, 300)
        place_enemy_far_from_monkey()
        monkey.startEffect(effects.disintegrate, INVULNERABLE_MS)
    }
})
let invulnerable_until = 0
let pizzas_eaten = 0
let combo = 0
let last_pizza_time = 0
let golden: Sprite = null
let turbo_until = 0
let turbo_ready_at = 0
let heart: Sprite = null
let enemy: Sprite = null
let monkey: Sprite = null
let level = 0
let COMBO_MAX = 0
let COMBO_WINDOW_MS = 0
let TURBO_COOLDOWN_MS = 0
let TURBO_MS = 0
let TURBO_SPEED = 0
let HEART_SECONDS = 0
let HEART_EVERY = 0
let INVULNERABLE_MS = 0
let BONUS_POINTS = 0
let BONUS_SECONDS = 0
let PIZZAS_PER_LEVEL = 0
let ENEMY_SPEED_STEP = 0
let ENEMY_START_SPEED = 0
let MAX_LIVES = 0
let TIME_PER_PIZZA = 0
// ---------- Constantes de ajuste (ver docs/MEJORAS.md) ----------
let START_TIME = 10
// segundos iniciales
TIME_PER_PIZZA = 3
// segundos que se ganan por pizza
let START_LIVES = 3
MAX_LIVES = 5
// tope de vidas con los corazones
ENEMY_START_SPEED = 25
ENEMY_SPEED_STEP = 5
// aumento de velocidad cada nivel
PIZZAS_PER_LEVEL = 5
BONUS_SECONDS = 5
// segundos que dura la pizza dorada
BONUS_POINTS = 5
INVULNERABLE_MS = 1000
// invulnerabilidad tras un golpe
HEART_EVERY = 7
// un corazon de vida extra cada N pizzas
HEART_SECONDS = 6
// segundos que dura el corazon
let BASE_SPEED = 100
// velocidad normal del mono
TURBO_SPEED = 170
// velocidad con turbo (boton A)
TURBO_MS = 800
// duracion del turbo
TURBO_COOLDOWN_MS = 3000
// espera entre turbos
COMBO_WINDOW_MS = 3000
// tiempo maximo entre pizzas para mantener el combo
COMBO_MAX = 3
level = 1
// ---------- Inicio ----------
scene.setBackgroundColor(10)
game.splash("Chase the Pizza", "Huye! A = turbo")
monkey = sprites.create(assets.image`Monkey`, SpriteKind.Player)
controller.moveSprite(monkey, BASE_SPEED, BASE_SPEED)
// El mono no puede salir de la pantalla
monkey.setStayInScreen(true)
let pizza = sprites.create(assets.image`pizza1`, SpriteKind.Food)
pizza.setPosition(randint(8, scene.screenWidth() - 8), randint(8, scene.screenHeight() - 8))
// Fantasma que persigue al mono
enemy = sprites.create(assets.image`ghost`, SpriteKind.Enemy)
place_enemy_far_from_monkey()
enemy.follow(monkey, ENEMY_START_SPEED)
info.setScore(0)
info.setLife(START_LIVES)
// La cuenta atras arranca desde el principio
info.startCountdown(START_TIME)
game.onUpdate(function () {
    // Cuando acaba el turbo, vuelve la velocidad normal
    if (turbo_until > 0 && game.runtime() >= turbo_until) {
        turbo_until = 0
        controller.moveSprite(monkey, BASE_SPEED, BASE_SPEED)
    }
})
