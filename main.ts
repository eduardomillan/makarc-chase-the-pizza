namespace SpriteKind {
    export const Bonus = SpriteKind.create()
}
/**
 * invulnerabilidad tras un golpe
 */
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
    music.play(music.melodyPlayable(music.magicWand), music.PlaybackMode.UntilDone)
    otherSprite.destroy(effects.starField, 300)
})
sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (sprite3, otherSprite3) {
    // Solo cuenta un golpe si ha pasado el periodo de invulnerabilidad
    if (game.runtime() >= invulnerable_until) {
        invulnerable_until = game.runtime() + INVULNERABLE_MS
        info.changeLifeBy(-1)
        music.play(music.melodyPlayable(music.smallCrash), music.PlaybackMode.UntilDone)
        scene.cameraShake(4, 300)
        place_enemy_far_from_monkey()
        monkey.startEffect(effects.disintegrate, INVULNERABLE_MS)
    }
})
// ---------- Eventos ----------
sprites.onOverlap(SpriteKind.Player, SpriteKind.Food, function (sprite2, otherSprite2) {
    info.changeScoreBy(1)
    pizzas_eaten += 1
    // Regla original: +3 s sobre el tiempo restante
    info.startCountdown(info.countdown() + TIME_PER_PIZZA)
    // La pizza reaparece sin quedar cortada por el borde
    otherSprite2.setPosition(randint(8, scene.screenWidth() - 8), randint(8, scene.screenHeight() - 8))
    music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.UntilDone)
    otherSprite2.startEffect(effects.confetti, 200)
    if (pizzas_eaten % PIZZAS_PER_LEVEL == 0) {
        // Sube el nivel: el fantasma corre mas
        level += 1
        enemy.follow(monkey, ENEMY_START_SPEED + (level - 1) * ENEMY_SPEED_STEP)
        music.play(music.melodyPlayable(music.powerUp), music.PlaybackMode.UntilDone)
        monkey.sayText("Nivel " + ("" + level), 1000, false)
        // Aparece la pizza dorada
        spawn_bonus()
    }
})
// Pizza dorada: bonus temporal
function spawn_bonus () {
    golden = sprites.create(img`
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
        `, SpriteKind.Bonus)
    golden.setPosition(randint(8, scene.screenWidth() - 8), randint(8, scene.screenHeight() - 8))
    golden.lifespan = BONUS_SECONDS * 1000
    golden.startEffect(effects.halo, BONUS_SECONDS * 1000)
}
let golden: Sprite = null
let pizzas_eaten = 0
let invulnerable_until = 0
let enemy: Sprite = null
let monkey: Sprite = null
let level = 0
let INVULNERABLE_MS = 0
let BONUS_POINTS = 0
let BONUS_SECONDS = 0
let PIZZAS_PER_LEVEL = 0
let ENEMY_SPEED_STEP = 0
let ENEMY_START_SPEED = 0
let TIME_PER_PIZZA = 0
// ---------- Constantes de ajuste (ver docs/MEJORAS.md) ----------
let START_TIME = 10
// segundos iniciales
TIME_PER_PIZZA = 3
// segundos que se ganan por pizza
let START_LIVES = 3
ENEMY_START_SPEED = 25
ENEMY_SPEED_STEP = 5
// aumento de velocidad cada nivel
PIZZAS_PER_LEVEL = 5
BONUS_SECONDS = 5
// segundos que dura la pizza dorada
BONUS_POINTS = 5
INVULNERABLE_MS = 1000
level = 1
// ---------- Inicio ----------
scene.setBackgroundColor(10)
game.splash("Chase the Pizza", "Huye del fantasma")
monkey = sprites.create(assets.image`Monkey`, SpriteKind.Player)
controller.moveSprite(monkey)
// El mono no puede salir de la pantalla
monkey.setStayInScreen(true)
let pizza = sprites.create(img`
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
    `, SpriteKind.Food)
pizza.setPosition(randint(8, scene.screenWidth() - 8), randint(8, scene.screenHeight() - 8))
// Fantasma que persigue al mono
enemy = sprites.create(img`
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
    `, SpriteKind.Enemy)
place_enemy_far_from_monkey()
enemy.follow(monkey, ENEMY_START_SPEED)
info.setScore(0)
info.setLife(START_LIVES)
// La cuenta atras arranca desde el principio
info.startCountdown(START_TIME)
