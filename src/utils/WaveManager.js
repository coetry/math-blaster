import { MathGenerator } from './MathGenerator.js';

export class WaveManager {
    constructor(scene) {
        this.scene = scene;
        this.currentWave = 0;
    }

    startNextWave() {
        this.currentWave++;
        const difficulty = this.getDifficultyForWave(this.currentWave);
        const problem = this.generateProblem(difficulty);
        const answers = this.generateAnswers(problem);

        return {
            wave: this.currentWave,
            problem: problem,
            answers: answers,
            difficulty: difficulty
        };
    }

    getDifficultyForWave(wave) {
        if (wave <= 5) {
            return {
                level: 0,
                operations: ['addition'],
                range: { min: 0, max: 10 }
            };
        } else if (wave <= 10) {
            return {
                level: 1,
                operations: ['addition', 'subtraction'],
                range: { min: 0, max: 20 }
            };
        } else if (wave <= 15) {
            return {
                level: 2,
                operations: ['addition', 'subtraction', 'multiplication'],
                range: { min: 0, max: 12 }
            };
        } else {
            return {
                level: 3,
                operations: ['addition', 'subtraction', 'multiplication', 'division'],
                range: { min: 1, max: 20 }
            };
        }
    }

    generateProblem(difficulty) {
        const operations = difficulty.operations;
        const operation = operations[MathGenerator.getRandomInt(0, operations.length - 1)];

        switch (operation) {
            case 'addition':
                return MathGenerator.generateAddition(difficulty.range);
            case 'subtraction':
                return MathGenerator.generateSubtraction(difficulty.range);
            case 'multiplication':
                return MathGenerator.generateMultiplication(difficulty.range);
            case 'division':
                return MathGenerator.generateDivision(difficulty.range);
            default:
                return MathGenerator.generateAddition(difficulty.range);
        }
    }

    generateAnswers(problem) {
        const wrongAnswers = MathGenerator.generateWrongAnswers(
            problem.answer,
            problem.operation,
            3
        );

        const answers = [
            { value: problem.answer, isCorrect: true },
            { value: wrongAnswers[0], isCorrect: false },
            { value: wrongAnswers[1], isCorrect: false },
            { value: wrongAnswers[2], isCorrect: false }
        ];

        return MathGenerator.shuffleArray(answers);
    }

    reset() {
        this.currentWave = 0;
    }
}
