export class MathGenerator {

    static getRandomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    static generateAddition(range = { min: 0, max: 10 }) {
        const a = this.getRandomInt(range.min, range.max);
        const b = this.getRandomInt(range.min, range.max);
        return {
            operand1: a,
            operand2: b,
            operation: 'addition',
            answer: a + b,
            displayText: `${a} + ${b} = ?`
        };
    }

    static generateSubtraction(range = { min: 0, max: 20 }) {
        const answer = this.getRandomInt(range.min, range.max);
        const b = this.getRandomInt(range.min, answer);
        const a = answer + b;
        return {
            operand1: a,
            operand2: b,
            operation: 'subtraction',
            answer: answer,
            displayText: `${a} - ${b} = ?`
        };
    }

    static generateMultiplication(range = { min: 0, max: 12 }) {
        const a = this.getRandomInt(range.min, range.max);
        const b = this.getRandomInt(range.min, range.max);
        return {
            operand1: a,
            operand2: b,
            operation: 'multiplication',
            answer: a * b,
            displayText: `${a} X ${b} = ?`
        };
    }

    static generateDivision(range = { min: 1, max: 10 }) {
        const divisor = this.getRandomInt(2, 10);
        const quotient = this.getRandomInt(range.min, range.max);
        const dividend = divisor * quotient;
        return {
            operand1: dividend,
            operand2: divisor,
            operation: 'division',
            answer: quotient,
            displayText: `${dividend} / ${divisor} = ?`
        };
    }

    static generateWrongAnswers(correctAnswer, operation, count = 3) {
        const wrongAnswers = new Set();
        let attempts = 0;
        const maxAttempts = 50;

        while (wrongAnswers.size < count && attempts < maxAttempts) {
            attempts++;
            let wrong;

            switch (operation) {
                case 'addition':
                case 'multiplication':
                    wrong = correctAnswer + this.getRandomInt(-5, 5);
                    break;
                case 'subtraction':
                    wrong = correctAnswer + this.getRandomInt(-3, 3);
                    break;
                case 'division':
                    wrong = correctAnswer + this.getRandomInt(-2, 2);
                    break;
                default:
                    wrong = correctAnswer + this.getRandomInt(-3, 3);
            }

            if (wrong > 0 && wrong !== correctAnswer && !wrongAnswers.has(wrong)) {
                wrongAnswers.add(wrong);
            }
        }

        // If we couldn't generate enough unique wrong answers, fill with fallbacks
        while (wrongAnswers.size < count) {
            const offset = wrongAnswers.size + 1;
            const fallback = Math.max(1, correctAnswer + (offset * 2));
            if (fallback !== correctAnswer) {
                wrongAnswers.add(fallback);
            }
        }

        return Array.from(wrongAnswers);
    }

    static shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}
