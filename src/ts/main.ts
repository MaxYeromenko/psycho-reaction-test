import '../scss/importer.scss'
import { showResults } from './result';
import { runSimpleReactionTest } from "./tests/firstTest"
import { runChoiceReactionTest } from './tests/secondTest';
import { runTimeEstimationTest } from './tests/thirdTest';

export const startCountdown = (time: HTMLElement, desc: HTMLElement,
    seconds: number, infoText: string, onStart: () => void): void => {

    time.textContent = `Тест розпочнеться за ${seconds} секунд.`;
    desc.textContent = infoText;

    let remaining = seconds;
    const countdownInterval = setInterval(() => {
        remaining--;
        if (remaining > 0) {
            time.textContent = `Тест розпочнеться за ${remaining} секунд.`;
            desc.textContent = infoText;
        } else {
            clearInterval(countdownInterval);
            time.textContent = "";
            desc.textContent = "";
            onStart();
        }
    }, 1000);
};

function startSelectedTests(t1 = false, t2 = false, t3 = false, s1 = 0, sType: 'light' | 'sound' = 'light', mode: 'optimal' | 'feedback' = 'optimal') {
    const queue: ((next: () => void) => void)[] = [];
    let simpleAvg = -1, choiceAvg = -1, choiceErrors = -1, timeAvgError = -1;

    if (t1) {
        queue.push((next) => {
            runSimpleReactionTest(sType, mode, (result) => {
                simpleAvg = result;
                next();
            });
        });
    }

    if (t2) {
        queue.push((next) => {
            runChoiceReactionTest(mode, (result) => {
                choiceAvg = result.avg;
                choiceErrors = result.errors;
                next();
            });
        });
    }

    if (t3) {
        queue.push((next) => {
            runTimeEstimationTest(s1, mode, (result) => {
                timeAvgError = result;
                next();
            });
        });
    }

    const runNext = () => {
        if (queue.length === 0) {
            setTimeout(() => showResults(simpleAvg, choiceAvg, choiceErrors, timeAvgError, () => resetPage(), () => resetPage()), 1500);
            return;
        }
        const nextTask = queue.shift()!;
        setTimeout(() => nextTask(runNext), 1500);
    };

    if (queue.length > 0) runNext();
}

function resetPage() {
    const app = document.querySelector<HTMLDivElement>('#app')!;

    const rawData = localStorage.getItem('reactionTests.settings');
    const saved = rawData ? JSON.parse(rawData) : {
        t1: true,
        t2: false,
        t3: false,
        s1: 5,
        sType: 'light',
        mode: 'optimal'
    };

    app.innerHTML = `
        <header>
            <i>Комплекс для оцінки властивостей нервової системи</i>
        </header>
        <main>
            <section class="homepage-section">
                <h1>Налаштування тестування</h1>
                <form id="test-selection">
                    <div class="test-selector">
                        <div class="test-group">
                            <label class="checkbox-container">
                                <input type="checkbox" name="t1" ${saved.t1 ? 'checked' : ''}>
                                <span class="custom-checkbox"></span>
                                Проста реакція
                            </label>
                            <div id="type-selector" style="display: ${saved.t1 ? 'initial' : 'none'}">
                                <select name="sType" class="custom-select">
                                    <option value="light" ${saved.sType === 'light' ? 'selected' : ''}>Світло</option>
                                    <option value="sound" ${saved.sType === 'sound' ? 'selected' : ''}>Звук</option>
                                </select>
                                <select name="mode" class="custom-select">
                                    <option value="optimal" ${saved.mode === 'optimal' ? 'selected' : ''}>Оптимальний</option>
                                    <option value="feedback" ${saved.mode === 'feedback' ? 'selected' : ''}>Зворотний зв'язок</option>
                                </select>
                            </div>
                        </div>

                        <label class="checkbox-container">
                            <input type="checkbox" name="t2" ${saved.t2 ? 'checked' : ''}>
                            <span class="custom-checkbox"></span>
                            Вибіркова реакція
                        </label>
                        <div class="test-group">
                            <label class="checkbox-container">
                                <input type="checkbox" name="t3" ${saved.t3 ? 'checked' : ''}>
                                <span class="custom-checkbox"></span>
                                Оцінка часу
                            </label>

                            <div id="time-selector" style="display: ${saved.t3 ? 'initial' : 'none'}">
                                <label>Інтервал: </label>
                                <select name="s1" class="custom-select">
                                    <option value="5" ${saved.s1 == 5 ? 'selected' : ''}>5 c</option>
                                    <option value="10" ${saved.s1 == 10 ? 'selected' : ''}>10 c</option>
                                    <option value="30" ${saved.s1 == 30 ? 'selected' : ''}>30 c</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <button type="submit" class="start-button">Почати обрані тести</button>
                </form>
            </section>
        </main>
        <footer>&copy; ${new Date().getFullYear()}, Maksym Yeromenko</footer>
    `;

    const form = app.querySelector<HTMLFormElement>('#test-selection')!;
    const checkT1 = form.querySelector<HTMLInputElement>('input[name="t1"]')!;
    const checkT3 = form.querySelector<HTMLInputElement>('input[name="t3"]')!;
    const typeDiv = form.querySelector<HTMLElement>('#type-selector')!;
    const timeDiv = form.querySelector<HTMLElement>('#time-selector')!;

    checkT1.addEventListener('change', () => {
        typeDiv.style.display = checkT1.checked ? 'initial' : 'none';
    });
    checkT3.addEventListener('change', () => {
        timeDiv.style.display = checkT3.checked ? 'initial' : 'none';
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const settings = {
            t1: fd.get('t1') !== null,
            t2: fd.get('t2') !== null,
            t3: fd.get('t3') !== null,
            s1: Number(fd.get('s1')),
            sType: fd.get('sType') as 'light' | 'sound',
            mode: fd.get('mode') as 'optimal' | 'feedback'
        };

        localStorage.setItem('reactionTests.settings', JSON.stringify(settings));
        startSelectedTests(settings.t1, settings.t2, settings.t3, settings.s1, settings.sType, settings.mode);
    });
}

resetPage();