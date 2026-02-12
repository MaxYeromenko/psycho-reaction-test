import { startCountdown } from "../main";

export function runChoiceReactionTest(
    mode: 'optimal' | 'feedback',
    onFinish: (result: { avg: number; errors: number }) => void
) {
    const main = document.querySelector("main")!;
    let waiting = false;
    let startTime = 0;
    let trials: number[] = [];
    let errors = 0;
    const totalTrials = mode === 'feedback' ? 12 : 5;
    let expectedKey: "ArrowLeft" | "ArrowRight" | null = null;
    let currentDelay = 2000;
    const MIN_DELAY = 500;

    main.innerHTML = `
        <section class="test-section">
            <h2 id="test-info">Натисніть ← (червоний) або → (зелений)</h2>
            <div class="reaction-indicator color"></div>
            <p class="result"></p>
            <div class="results"></div>
        </section>
    `;

    const indicator = main.querySelector(".reaction-indicator") as HTMLElement;
    const resultText = main.querySelector(".result") as HTMLElement;
    const resultsContainer = main.querySelector(".results") as HTMLElement;
    const infoHeader = main.querySelector("#test-info") as HTMLElement;

    const startTrial = () => {
        waiting = false;
        indicator.textContent = "";
        indicator.className = "reaction-indicator color";
        expectedKey = null;

        const delay = mode === 'optimal' ? 1000 + Math.random() * 2500 : currentDelay;

        resultText.textContent = `Спроба ${trials.length + errors + 1}. Очікуйте...`;
        if (mode === 'feedback') {
            infoHeader.textContent = `Пауза між сигналами: ${delay.toFixed(0)} мс`;
        }

        setTimeout(() => {
            const isGreen = Math.random() < 0.5;
            indicator.classList.add(isGreen ? "green" : "red");
            expectedKey = isGreen ? "ArrowRight" : "ArrowLeft";
            startTime = performance.now();
            waiting = true;
        }, delay);
    };

    const handleKey = (e: KeyboardEvent) => {
        if (!waiting) return;
        waiting = false;

        const reactionTime = performance.now() - startTime;
        const record = document.createElement("span");

        if (e.key !== expectedKey) {
            errors++;
            record.textContent = `Спроба ${trials.length + errors}: Помилка!`;
            record.style.color = "red";
            resultText.textContent = "Помилка! Неправильна клавіша.";

            if (mode === 'feedback') currentDelay += 200;
        } else {
            trials.push(reactionTime);
            record.textContent = `Спроба ${trials.length + errors}: ${reactionTime.toFixed(2)} мс`;
            indicator.textContent = `${reactionTime.toFixed(0)} мс`;

            if (mode === 'feedback') {
                currentDelay = Math.max(MIN_DELAY, currentDelay - 150);
            }
        }

        resultsContainer.appendChild(record);

        if (trials.length + errors < totalTrials) {
            setTimeout(startTrial, 1000);
        } else {
            document.removeEventListener("keydown", handleKey);
            const avg = trials.length > 0 ? trials.reduce((a, b) => a + b, 0) / trials.length : 0;

            indicator.className = "reaction-indicator color finished";
            indicator.innerHTML = `<span>Сер. час: ${avg.toFixed(2)} мс</span><span>Помилок: ${errors}</span>`;
            onFinish({ avg, errors });
        }
    };

    startCountdown(
        indicator,
        resultText,
        3,
        "Вибіркова реакція: реагуйте на колір відповідною стрілкою.",
        () => {
            document.addEventListener("keydown", handleKey);
            startTrial();
        }
    );
}