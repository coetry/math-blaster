import { Scene } from "phaser";
import { Player } from "../gameobjects/Player";
import { MathEnemy } from "../gameobjects/MathEnemy";
import { WaveManager } from "../utils/WaveManager";

export class MainScene extends Scene {
    player = null;
    mathEnemies = [];
    waveManager = null;
    cursors = null;

    points = 0;
    game_over_timeout = 60;
    max_health = 100;
    health = 100;

    currentWaveData = null;
    enemyTypes = ['blue', 'blue-fat', 'yellow', 'rock'];

    constructor() {
        super("MainScene");
    }

    init() {
        this.cameras.main.fadeIn(1000, 0, 0, 0);
        this.scene.launch("MenuScene");

        // Reset game state
        this.points = 0;
        this.game_over_timeout = 60;
        this.health = this.max_health;
        this.mathEnemies = [];
        this.waveManager = new WaveManager(this);
    }

    create() {
        this.add.image(0, 0, "background")
            .setOrigin(0, 0);
        this.add.image(0, this.scale.height, "floor").setOrigin(0, 1);

        // Player
        this.player = new Player({ scene: this });

        // Cursor keys
        this.cursors = this.input.keyboard.createCursorKeys();
        this.cursors.space.on("down", () => {
            this.player.fire();
        });
        this.input.on("pointerdown", (pointer) => {
            this.player.fire(pointer.x, pointer.y);
        });

        // Set up physics group for enemies (will be populated per wave)
        this.enemyGroup = this.physics.add.group();

        // This event comes from MenuScene
        this.game.events.on("start-game", () => {
            this.scene.stop("MenuScene");
            this.scene.launch("HudScene", {
                remaining_time: this.game_over_timeout,
                max_health: this.max_health
            });

            // Initialize health bar
            this.time.delayedCall(100, () => {
                this.scene.get("HudScene").update_health(this.health);
            });

            this.player.start();

            // Start first wave
            this.time.delayedCall(1500, () => {
                this.startNextWave();
            });

            // Game Over timeout
            this.time.addEvent({
                delay: 1000,
                loop: true,
                callback: () => {
                    if (this.game_over_timeout === 0) {
                        this.triggerGameOver();
                    } else {
                        this.game_over_timeout--;
                        this.scene.get("HudScene").update_timeout(this.game_over_timeout);
                    }
                }
            });
        });
    }

    startNextWave() {
        // Get wave data from WaveManager
        this.currentWaveData = this.waveManager.startNextWave();

        // Update HUD
        const hudScene = this.scene.get("HudScene");
        hudScene.update_problem(this.currentWaveData.problem.displayText);
        hudScene.update_wave(this.currentWaveData.wave);

        // Clear any existing enemies
        this.destroyAllEnemies();

        // Spawn 4 enemies
        this.spawnEnemies();
    }

    spawnEnemies() {
        const positions = [
            { x: 760, y: 120 },
            { x: 760, y: 220 },
            { x: 760, y: 320 },
            { x: 760, y: 420 }
        ];

        // Shuffle enemy types and answers for variety
        const shuffledTypes = this.shuffleArray([...this.enemyTypes]);
        const answers = this.currentWaveData.answers;

        for (let i = 0; i < 4; i++) {
            const enemy = new MathEnemy(this, shuffledTypes[i]);
            enemy.setPosition(this.scale.width + 150, positions[i].y);
            enemy.setNumber(answers[i].value, answers[i].isCorrect);

            this.mathEnemies.push(enemy);
            this.enemyGroup.add(enemy);

            // Tween enemy to position with stagger
            this.time.delayedCall(i * 100, () => {
                enemy.moveTo(positions[i].x, positions[i].y, 800);
            });
        }

        // Set up collision detection for this wave (only once)
        if (!this.collisionSetup) {
            this.physics.add.overlap(this.player.bullets, this.enemyGroup, (bullet, enemy) => {
                this.onBulletHitEnemy(bullet, enemy);
            });
            this.collisionSetup = true;
        }
    }

    onBulletHitEnemy(bullet, enemy) {
        // Don't process if bullet or enemy already inactive
        if (!bullet.active || !enemy.active) return;

        // Deactivate bullet (it's pooled, don't destroy)
        bullet.setActive(false);
        bullet.setVisible(false);

        if (enemy.isCorrectAnswer) {
            // CORRECT ANSWER!
            this.points += 50;
            this.game_over_timeout += 5; // Add 5 seconds bonus

            this.scene.get("HudScene").update_points(this.points);
            this.scene.get("HudScene").update_timeout(this.game_over_timeout);

            // Green flash for success
            this.cameras.main.flash(300, 0, 255, 0);

            // Destroy all enemies
            this.destroyAllEnemies();

            // Start next wave after delay
            this.time.delayedCall(1000, () => {
                this.startNextWave();
            });
        } else {
            // WRONG ANSWER!
            this.health -= 20;
            this.scene.get("HudScene").update_health(this.health);

            // Red flash and shake for wrong answer
            this.cameras.main.shake(200, 0.01);
            this.cameras.main.flash(300, 255, 0, 0);

            // Remove this enemy from array and group
            const index = this.mathEnemies.indexOf(enemy);
            if (index > -1) {
                this.mathEnemies.splice(index, 1);
            }
            this.enemyGroup.remove(enemy);

            // Destroy only this enemy
            enemy.destroy();

            // Check for game over
            if (this.health <= 0) {
                this.triggerGameOver();
            }
        }
    }

    destroyAllEnemies() {
        this.mathEnemies.forEach(enemy => {
            if (enemy && enemy.active) {
                this.enemyGroup.remove(enemy);
                enemy.destroy();
            }
        });
        this.mathEnemies = [];
    }

    triggerGameOver() {
        // Remove the event listener to avoid duplicate events
        this.game.events.removeListener("start-game");
        // Stop the HUD scene
        this.scene.stop("HudScene");
        // Start game over scene
        this.scene.start("GameOverScene", { points: this.points });
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    update() {
        this.player.update();

        // Update all enemies
        this.mathEnemies.forEach(enemy => {
            if (enemy && enemy.active) {
                enemy.update();
            }
        });

        // Player movement
        if (this.cursors.up.isDown) {
            this.player.move("up");
        }
        if (this.cursors.down.isDown) {
            this.player.move("down");
        }
    }
}
