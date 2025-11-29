import { Physics } from "phaser";

export class MathEnemy extends Physics.Arcade.Sprite {
    constructor(scene, enemyType) {
        super(scene, 0, 0, `enemy-${enemyType}`);

        this.scene = scene;
        this.enemyType = enemyType;
        this.assignedNumber = 0;
        this.isCorrectAnswer = false;
        this.bobbingTween = null;

        this.scene.add.existing(this);
        this.scene.physics.add.existing(this);

        // Set scale based on enemy type
        this.setScale(this.getScaleForType(enemyType));

        // Create number background
        this.numberBg = this.scene.add.rectangle(
            this.x,
            this.y - 40,
            70,
            45,
            0x000000,
            0.8
        ).setOrigin(0.5);

        // Create number text
        this.numberText = this.scene.add.bitmapText(
            this.x,
            this.y - 40,
            'knighthawks',
            '',
            36
        ).setOrigin(0.5);
    }

    getScaleForType(type) {
        switch (type) {
            case 'blue':
                return 4;
            case 'blue-fat':
                return 3.5;
            case 'yellow':
                return 4;
            case 'rock':
                return 3;
            default:
                return 3.5;
        }
    }

    setNumber(number, isCorrect) {
        this.assignedNumber = number;
        this.isCorrectAnswer = isCorrect;
        this.numberText.setText(number.toString());
    }

    moveTo(x, y, duration = 800) {
        this.scene.tweens.add({
            targets: this,
            x: x,
            y: y,
            duration: duration,
            ease: 'Power2',
            onComplete: () => {
                this.startBobbing();
            }
        });
    }

    startBobbing() {
        const targetY = this.y + 30;
        this.bobbingTween = this.scene.tweens.add({
            targets: this,
            y: targetY,
            duration: 1500,
            ease: 'Sine.InOut',
            yoyo: true,
            repeat: -1
        });
    }

    stopBobbing() {
        if (this.bobbingTween) {
            this.bobbingTween.stop();
            this.bobbingTween = null;
        }
    }

    update() {
        if (this.numberText && this.numberBg) {
            this.numberText.setPosition(this.x, this.y - 40);
            this.numberBg.setPosition(this.x, this.y - 40);
        }
    }

    destroy() {
        this.stopBobbing();

        if (this.numberText) {
            this.numberText.destroy();
            this.numberText = null;
        }

        if (this.numberBg) {
            this.numberBg.destroy();
            this.numberBg = null;
        }

        super.destroy();
    }
}
