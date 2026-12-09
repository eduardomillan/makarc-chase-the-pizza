namespace SpriteKind {
    export const Bonus = SpriteKind.create()
}

// ---------- Constantes de ajuste (ver docs/MEJORAS.md) ----------
const START_TIME = 10          // segundos iniciales
const TIME_PER_PIZZA = 3       // segundos que se ganan por pizza
const START_LIVES = 3
const ENEMY_START_SPEED = 25
const ENEMY_SPEED_STEP = 5     // aumento de velocidad cada nivel
const PIZZAS_PER_LEVEL = 5
const BONUS_SECONDS = 5        // tiempo que dura la pizza dorada en pantalla
const BONUS_POINTS = 5

let pizzasEaten = 0
let level = 1
let invulnerable = false

function randomPosition(sprite: Sprite) {
    // Mejora 3: la pizza nunca aparece medio cortada por el borde
    sprite.setPosition(
        randint(sprite.width / 2, scene.screenWidth() - sprite.width / 2),
        randint(sprite.height / 2, scene.screenHeight() - sprite.height / 2)
    )
}

function placeEnemyFarFromMonkey() {
    // Aparece en el lado de la pantalla opuesto al mono
    enemy.x = monkey.x < scene.screenWidth() / 2 ? scene.screenWidth() - 8 : 8
    enemy.y = monkey.y < scene.screenHeight() / 2 ? scene.screenHeight() - 8 : 8
}

function spawnBonus() {
    // Mejora 5: pizza dorada temporal
    let golden = sprites.create(img`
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
    randomPosition(golden)
    golden.lifespan = BONUS_SECONDS * 1000
    golden.startEffect(effects.halo, BONUS_SECONDS * 1000)
}

// ---------- Inicio ----------
scene.setBackgroundColor(10)

// Mejora 5 (extra): pantalla de instrucciones
game.splash("Chase the Pizza", "Come pizzas, huye del fantasma")

let monkey = sprites.create(assets.image`Monkey`, SpriteKind.Player)
controller.moveSprite(monkey)
// Mejora 3: el mono no puede salir de la pantalla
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
randomPosition(pizza)

// Mejora 1: enemigo que persigue al mono
let enemy = sprites.create(img`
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
placeEnemyFarFromMonkey()
enemy.follow(monkey, ENEMY_START_SPEED)

info.setScore(0)
info.setLife(START_LIVES)
// El contador ahora arranca desde el principio (antes solo tras la primera pizza)
info.startCountdown(START_TIME)

// ---------- Eventos ----------
sprites.onOverlap(SpriteKind.Player, SpriteKind.Food, function (sprite, otherSprite) {
    info.changeScoreBy(1)
    pizzasEaten += 1
    // Se mantiene la regla original: +3 s sobre el tiempo restante
    info.startCountdown(info.countdown() + TIME_PER_PIZZA)
    randomPosition(otherSprite)
    // Mejora 4: sonido y efecto visual
    music.baDing.play()
    otherSprite.startEffect(effects.confetti, 200)

    if (pizzasEaten % PIZZAS_PER_LEVEL == 0) {
        // Mejora 2: sube el nivel y el fantasma corre más
        level += 1
        enemy.follow(monkey, ENEMY_START_SPEED + (level - 1) * ENEMY_SPEED_STEP)
        music.powerUp.play()
        monkey.sayText("Nivel " + level, 1000, false)
        // Mejora 5: aparece la pizza dorada
        spawnBonus()
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Bonus, function (sprite, otherSprite) {
    info.changeScoreBy(BONUS_POINTS)
    info.startCountdown(info.countdown() + TIME_PER_PIZZA * 2)
    music.magicWand.play()
    otherSprite.destroy(effects.starField, 300)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (sprite, otherSprite) {
    if (invulnerable) {
        return
    }
    invulnerable = true
    info.changeLifeBy(-1)
    music.smallCrash.play()
    scene.cameraShake(4, 300)
    placeEnemyFarFromMonkey()
    // Un segundo de invulnerabilidad parpadeando
    monkey.startEffect(effects.disintegrate, 1000)
    control.runInParallel(function () {
        pause(1000)
        invulnerable = false
    })
})
