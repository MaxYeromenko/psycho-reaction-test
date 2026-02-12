export function showResults(
    simpleAvg: number,
    choiceAvg: number,
    choiceErrors: number,
    timeAvgError: number,
    onRepeat?: () => void,
    onReturn?: () => void,
) {
    const app = document.querySelector<HTMLElement>('#app')!;
    const main = app.querySelector('main') ?? document.querySelector('main')!;

    main.innerHTML = '';
    const section = document.createElement('section');
    section.className = 'test-section results-section';

    const title = document.createElement('h1');
    title.textContent = 'Результати психофізіологічного профілю';
    section.appendChild(title);

    const cardsContainer = document.createElement('div');
    cardsContainer.className = 'results-cards';

    const createResultCard = (label: string, value: string, percent: number, color: string) => {
        const card = document.createElement('div');
        card.className = 'result-card';
        card.innerHTML = `
            <div class="card-info">
                <span class="card-label">${label}</span>
                <span class="card-value">${value}</span>
            </div>
            <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width: ${Math.min(percent, 100)}%; background-color: ${color};"></div>
            </div>
        `;
        return card;
    };

    if (simpleAvg > -1) {
        const simpleScore = Math.max(0, 100 - (simpleAvg - 150) / 3.5);
        const color = simpleAvg < 200 ? '#4caf50' : (simpleAvg < 300 ? '#ff9800' : '#f44336');
        cardsContainer.appendChild(createResultCard('Проста реакція', `${simpleAvg.toFixed(0)} мс`, simpleScore, color));
    }

    if (choiceAvg > -1) {
        const choiceScore = Math.max(0, 100 - (choiceAvg - 250) / 4);
        const color = choiceAvg < 350 ? '#2196f3' : '#ffc107';
        cardsContainer.appendChild(createResultCard('Вибіркова реакція', `${choiceAvg.toFixed(0)} мс`, choiceScore, color));
    }

    if (timeAvgError > -1) {
        const timeScore = Math.max(0, 100 - timeAvgError * 2);
        cardsContainer.appendChild(createResultCard('Точність (почуття часу)', `${timeAvgError.toFixed(1)}%`, timeScore, '#9c27b0'));
    }

    section.appendChild(cardsContainer);

    const conclusions = document.createElement('div');
    conclusions.className = 'conclusions-box';
    conclusions.innerHTML = '<h3>Психофізіологічний висновок</h3>';

    let strengthText = "";
    let mobilityText = "";

    if (choiceErrors > -1) {
        if (choiceErrors === 0) {
            strengthText = "<strong>Сильна нервова система:</strong> ви демонструєте високу стійкість до збудження та здатність безпомилково працювати в умовах вибору.";
        } else if (choiceErrors <= 2) {
            strengthText = "<strong>Середня сила НС:</strong> стабільна робота, проте при зростанні темпу можливі поодинокі збої.";
        } else {
            strengthText = "<strong>Слабка нервова система:</strong> швидке виснаження при дефіциті часу, схильність до помилок при високому навантаженні.";
        }
    }

    if (simpleAvg > -1) {
        if (simpleAvg < 200) {
            mobilityText = "<strong>Висока рухливість нервових процесів:</strong> швидка зміна процесів збудження та гальмування, легка адаптація до нових стимулів.";
        } else {
            mobilityText = "<strong>Інертність/Середня рухливість:</strong> нервові процеси протікають стабільно, але зміна реакцій вимагає більше часу.";
        }
    }

    if (strengthText) {
        const p1 = document.createElement('p');
        p1.innerHTML = strengthText;
        conclusions.appendChild(p1);
    }
    if (mobilityText) {
        const p2 = document.createElement('p');
        p2.innerHTML = mobilityText;
        conclusions.appendChild(p2);
    }

    section.appendChild(conclusions);

    const controls = document.createElement('div');
    controls.className = 'controls';

    const repeatBtn = document.createElement('button');
    repeatBtn.className = 'btn-repeat';
    repeatBtn.textContent = 'Повторити тест';
    repeatBtn.onclick = () => onRepeat ? onRepeat() : location.reload();

    const returnBtn = document.createElement('button');
    returnBtn.className = 'btn-return';
    returnBtn.textContent = 'На головну';
    returnBtn.onclick = () => onReturn ? onReturn() : location.reload();

    controls.append(repeatBtn, returnBtn);
    section.appendChild(controls);

    main.appendChild(section);
}