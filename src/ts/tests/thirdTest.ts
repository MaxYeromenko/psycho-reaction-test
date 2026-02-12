import { startCountdown } from "../main";

export function runTimeEstimationTest(
    initialTime: number,
    mode: 'optimal' | 'feedback',
    onFinish: (result: number) => void
) {
    const main = document.querySelector("main")!;
    let waiting = false;
    let startTime = 0;
    let trials: number[] = [];
    const totalTrials = mode === 'feedback' ? 10 : 5;
    let targetInterval = initialTime * 1000;

    main.innerHTML = `
        <section class="test-section">
            <h2 id="test-info">Відтворіть заданий інтервал часу</h2>
            <div class="reaction-indicator color"></div>
            <p class="result"></p>
            <div class="results"></div>
            <button class="control-button visible">Старт</button>
        </section>
    `;

    const indicator = main.querySelector(".reaction-indicator") as HTMLElement;
    const resultText = main.querySelector(".result") as HTMLElement;
    const resultsContainer = main.querySelector(".results") as HTMLElement;
    const controlButton = main.querySelector(".control-button") as HTMLElement;
    const infoHeader = main.querySelector("#test-info") as HTMLElement;

    const startTrial = () => {
        controlButton.classList.add("visible");
        controlButton.textContent = "Старт";
        indicator.textContent = "";
        indicator.className = "reaction-indicator color";
        waiting = false;

        resultText.textContent = `Спроба ${trials.length + 1}. Ціль: ${targetInterval / 1000} сек`;
        if (mode === 'feedback') {
            infoHeader.textContent = `Режим зворотного зв'язку: інтервал адаптується`;
        }
    };

    const handleClick = () => {
        if (!waiting) {
            startTime = performance.now();
            waiting = true;
            controlButton.textContent = "Стоп";
            indicator.classList.add("green");
            resultText.textContent = "Відлік пішов... Натисніть 'Стоп', коли час вийде.";
        } else {
            const estimatedTime = performance.now() - startTime;
            const error = Math.abs(estimatedTime - targetInterval);
            const errorPercent = (error / targetInterval) * 100;

            trials.push(errorPercent);

            const span = document.createElement("span");
            span.textContent = `Спр. ${trials.length}: ${estimatedTime.toFixed(0)}мс (похибка ${errorPercent.toFixed(1)}%)`;
            resultsContainer.appendChild(span);

            if (mode === 'feedback') {
                if (errorPercent > 20) targetInterval = Math.max(2000, targetInterval - 500);
                else targetInterval += 500;
            }

            if (trials.length < totalTrials) {
                setTimeout(startTrial, 1000);
            } else {
                const avgError = trials.reduce((a, b) => a + b, 0) / trials.length;
                indicator.className = "reaction-indicator color finished";
                indicator.textContent = `Сер. похибка: ${avgError.toFixed(1)}%`;
                controlButton.remove();
                onFinish(avgError);
            }
        }
    };

    startCountdown(
        indicator, resultText, 3,
        `Ціль: ${targetInterval / 1000}с. Натисніть 'Старт', зачекайте потрібний час і натисніть 'Стоп'.`,
        () => {
            controlButton.addEventListener("click", handleClick);
            startTrial();
        }
    );
}