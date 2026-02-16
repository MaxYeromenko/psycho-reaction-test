import { startCountdown } from "../main";

export function runSimpleReactionTest(
    type: 'light' | 'sound',
    mode: 'optimal' | 'feedback',
    onFinish: (avg: number) => void
) {
    const main = document.querySelector("main")!;
    let startTime = 0;
    let trials: number[] = [];
    const totalTrials = mode === 'feedback' ? 10 : 5;
    let currentDelay = 2000;

    main.innerHTML = `
        <section class="test-section">
            <h2 id="test-info">Приготуйтеся до тесту</h2>
            <div class="reaction-indicator color"></div>
            <p class="result"></p>
            <div class="results"></div>
        </section>
    `;

    const indicator = main.querySelector(".reaction-indicator") as HTMLElement;
    const resultText = main.querySelector(".result") as HTMLElement;
    const resultsContainer = main.querySelector(".results") as HTMLElement;
    const infoHeader = main.querySelector("#test-info") as HTMLElement;

    const playSound = () => {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const osc = audioCtx.createOscillator();
        osc.connect(audioCtx.destination);
        osc.start();
        setTimeout(() => osc.stop(), 100);
    };

    const startTrial = () => {
        indicator.className = "reaction-indicator color";
        indicator.textContent = "";

        const delay = mode === 'optimal' ? 1000 + Math.random() * 2000 : currentDelay;

        resultText.textContent = `Спроба ${trials.length + 1}. Очікування сигналу...`;
        if (mode === 'feedback') {
            infoHeader.textContent = `Поточний інтервал (пауза): ${delay.toFixed(0)} мс`;
        }

        setTimeout(() => {
            if (type === 'light') indicator.classList.add("green");
            else {
                playSound();
                indicator.textContent = "ЗВУК!";
            }

            startTime = performance.now();
            window.addEventListener("mousedown", handleInput, { once: true });
        }, delay);
    };

    const handleInput = () => {
        const reactionTime = performance.now() - startTime;
        trials.push(reactionTime);

        const span = document.createElement("span");
        span.textContent = `Спроба ${trials.length}: ${reactionTime.toFixed(2)} мс`;
        resultsContainer.appendChild(span);

        if (mode === 'feedback') {
            currentDelay = Math.max(400, currentDelay - 20);
        }

        if (trials.length < totalTrials) {
            setTimeout(startTrial, 200);
        } else {
            const avg = trials.reduce((a, b) => a + b, 0) / trials.length;
            indicator.classList.add("finished");
            indicator.textContent = `Готово! Середній час: ${avg.toFixed(2)} мс`;
            onFinish(avg);
        }
    };

    startCountdown(
        indicator,
        resultText,
        3,
        `Тип: ${type === 'light' ? 'Світло' : 'Звук'}. Режим: ${mode === 'optimal' ? 'Стандарт' : 'Динамічний'}.`, startTrial
    );
}