import { Scene } from "phaser";

// The HUD scene is the scene that shows the points and the remaining time.
export class HudScene extends Scene {

    remaining_time = 0;
    max_health = 100;

    remaining_time_text;
    points_text;
    health_bar;
    health_bar_bg;
    problem_text;
    wave_text;

    constructor() {
        super("HudScene");
    }

    init(data) {
        this.cameras.main.fadeIn(1000, 0, 0, 0);
        this.remaining_time = data.remaining_time;
        this.max_health = data.max_health || 100;
    }

    create() {
        // Problem display at top center
        this.problem_text = this.add.bitmapText(
            this.scale.width / 2,
            15,
            "knighthawks",
            "",
            40
        ).setOrigin(0.5, 0);

        // Wave counter
        this.wave_text = this.add.bitmapText(10, 10, "pixelfont", "WAVE:1", 20);

        // Points
        this.points_text = this.add.bitmapText(10, 35, "pixelfont", "POINTS:0000", 20);

        // Timer
        this.remaining_time_text = this.add.bitmapText(
            this.scale.width - 10,
            10,
            "pixelfont",
            `TIME:${this.remaining_time}s`,
            20
        ).setOrigin(1, 0);

        // Health bar
        const health_bar_width = 200;
        const health_bar_height = 20;
        const health_bar_x = 10;
        const health_bar_y = 60;

        // Background (empty health)
        this.health_bar_bg = this.add.rectangle(health_bar_x, health_bar_y, health_bar_width, health_bar_height, 0x660000)
            .setOrigin(0, 0);

        // Foreground (current health)
        this.health_bar = this.add.rectangle(health_bar_x, health_bar_y, health_bar_width, health_bar_height, 0x00ff00)
            .setOrigin(0, 0);

        // Health label
        this.add.bitmapText(health_bar_x, health_bar_y + health_bar_height + 5, "pixelfont", "HEALTH", 16);
    }

    update_points(points) {
        this.points_text.setText(`POINTS:${points.toString().padStart(4, "0")}`);
    }

    update_timeout(timeout) {
        this.remaining_time_text.setText(`TIME:${timeout.toString().padStart(2, "0")}s`);
    }

    update_health(health) {
        const health_percentage = Math.max(0, health / this.max_health);
        this.health_bar.width = 200 * health_percentage;

        // Change color based on health level
        if (health_percentage > 0.6) {
            this.health_bar.setFillStyle(0x00ff00); // Green
        } else if (health_percentage > 0.3) {
            this.health_bar.setFillStyle(0xffaa00); // Orange
        } else {
            this.health_bar.setFillStyle(0xff0000); // Red
        }
    }

    update_problem(problemText) {
        if (this.problem_text) {
            this.problem_text.setText(problemText);
        }
    }

    update_wave(waveNumber) {
        if (this.wave_text) {
            this.wave_text.setText(`WAVE:${waveNumber}`);
        }
    }
}