let score = 0;
let clickPower = 1;
let hasAutoClick = false;

// Ограничения множителей (множитель: макс. количество покупок)
const multiplierLimits = {
    2: 6,
    3: 5,
    4: 5,
    6: 3,
    7: 2,
    8: 1,
    9: 1,
    10: 1,
    67: 1
};

// Сколько раз уже куплен каждый множитель
let multiplierPurchased = {
    2: 0,
    3: 0,
    4: 0,
    6: 0,
    7: 0,
    8: 0,
    9: 0,
    10: 0,
    67: 0
};

// Цены множителей
const multiplierCost = {
    2: 100,
    3: 300,
    4: 500,
    6: 1000,
    7: 2000,
    8: 5000,
    9: 10000,
    10: 20000,
    67: 100000
};

// Звук
const clickSound = document.getElementById('clickSound');

function playClick() {
    if (clickSound) {
        clickSound.currentTime = 0;
        clickSound.play().catch(e => console.log('Звук заблокирован'));
    }
}

// Обновление интерфейса
function updateUI() {
    document.getElementById('counter').innerText = Math.floor(score);
    document.getElementById('perClick').innerText = clickPower;
    updateMultiplierButtons();
    updateAutoStatus();
}

// Обновление статуса автокликера
function updateAutoStatus() {
    const statusSpan = document.getElementById('autoStatus');
    const autoCard = document.getElementById('autoClickerCard');
    if (hasAutoClick) {
        statusSpan.innerText = '✅ АКТИВИРОВАН';
        statusSpan.style.background = "#2ecc71";
        autoCard.classList.add('disabled');
    } else {
        statusSpan.innerText = '⏳ Доступен за 148867 🥭';
        statusSpan.style.background = "#ffc489";
        autoCard.classList.remove('disabled');
    }
}

// Обновление кнопок множителей
function updateMultiplierButtons() {
    const container = document.getElementById('tab-multipliers');
    let html = '';
    for (let [mult, maxCount] of Object.entries(multiplierLimits)) {
        const purchased = multiplierPurchased[mult];
        const remaining = maxCount - purchased;
        const cost = multiplierCost[mult];
        const isSoldOut = remaining <= 0;
        html += `
            <div class="card ${isSoldOut ? 'disabled' : ''}" data-mult="${mult}" data-cost="${cost}">
                <div class="card-title">✨ ×${mult} МНОЖИТЕЛЬ</div>
                <div class="card-price">${cost.toLocaleString()} 🥭</div>
                <div class="card-desc">Умножает силу клика на ${mult}</div>
                <div class="limit-badge">${isSoldOut ? '❌ Лимит исчерпан' : `🎯 осталось: ${remaining} / ${maxCount}`}</div>
            </div>
        `;
    }
    container.innerHTML = html;

    // Навешиваем обработчики
    document.querySelectorAll('#tab-multipliers .card').forEach(card => {
        if (card.classList.contains('disabled')) return;
        const mult = parseInt(card.dataset.mult);
        const cost = parseInt(card.dataset.cost);
        card.addEventListener('click', () => buyMultiplier(mult, cost));
    });
}

// Всплывающее уведомление
function showMessage(text, isError = false) {
    const toast = document.createElement('div');
    toast.className = 'toast-notify';
    toast.innerText = text;
    toast.style.background = isError ? '#942020cc' : '#1f543bdd';
    toast.style.borderLeftColor = isError ? '#f55' : '#f1c40f';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

// Клик по манго
function clickMango() {
    score += clickPower;
    updateUI();
    playClick();
    const img = document.querySelector('.mango-img');
    img.style.transform = 'scale(0.92)';
    setTimeout(() => img.style.transform = 'scale(1)', 100);
}

// Улучшение +1
function upgradePlusOne() {
    if (score >= 50) {
        score -= 50;
        clickPower += 1;
        updateUI();
        showMessage(`✅ Сила клика +1! Теперь ${clickPower}`, false);
        playClick();
    } else {
        showMessage(`❌ Не хватает манго! Нужно 50`, true);
    }
}

// Покупка множителя
function buyMultiplier(value, cost) {
    const maxCount = multiplierLimits[value];
    const purchased = multiplierPurchased[value];
    if (purchased >= maxCount) {
        showMessage(`❌ Множитель ×${value} уже куплен макс. ${maxCount} раз(а)`, true);
        return;
    }
    if (score >= cost) {
        score -= cost;
        clickPower *= value;
        multiplierPurchased[value]++;
        updateUI();
        showMessage(`✨ ×${value} куплен! Сила клика стала ${clickPower} ✨`, false);
        playClick();
    } else {
        showMessage(`💰 Недостаточно манго! Нужно ${cost.toLocaleString()}`, true);
    }
}

// Покупка автокликера (148867 манго)
function buyAutoClicker() {
    if (hasAutoClick) {
        showMessage("🤖 Автокликер уже работает!", true);
        return;
    }
    const autoCost = 148867;
    if (score >= autoCost) {
        score -= autoCost;
        hasAutoClick = true;
        updateUI();
        showMessage("🤖✨ АВТОКЛИКЕР АКТИВИРОВАН! +1 доход каждую секунду ✨🤖", false);
        playClick();
    } else {
        showMessage(`🍃 Не хватает манго! Нужно ещё ${(autoCost - Math.floor(score)).toLocaleString()}`, true);
    }
}

// Автокликер (раз в секунду)
setInterval(() => {
    if (hasAutoClick) {
        score += clickPower;
        updateUI();
        const mangoImg = document.querySelector('.mango-img');
        mangoImg.style.filter = 'drop-shadow(0 0 8px gold)';
        setTimeout(() => mangoImg.style.filter = '', 150);
    }
}, 1000);

// Переключение вкладок
function openTab(tabId) {
    document.getElementById('tab-upgrades').style.display = 'none';
    document.getElementById('tab-multipliers').style.display = 'none';
    document.getElementById('tab-autoclicker').style.display = 'none';
    
    if (tabId === 'upgrades') document.getElementById('tab-upgrades').style.display = 'grid';
    if (tabId === 'multipliers') document.getElementById('tab-multipliers').style.display = 'grid';
    if (tabId === 'auto') document.getElementById('tab-autoclicker').style.display = 'grid';

    document.getElementById('tabUpgradesBtn').classList.remove('active');
    document.getElementById('tabMultipliersBtn').classList.remove('active');
    document.getElementById('tabAutoBtn').classList.remove('active');
    
    if (tabId === 'upgrades') document.getElementById('tabUpgradesBtn').classList.add('active');
    if (tabId === 'multipliers') document.getElementById('tabMultipliersBtn').classList.add('active');
    if (tabId === 'auto') document.getElementById('tabAutoBtn').classList.add('active');
}

// Обработчики событий
document.getElementById('mangoClickArea').addEventListener('click', clickMango);
document.getElementById('upgradePlusOneBtn').addEventListener('click', upgradePlusOne);
document.getElementById('autoClickerCard').addEventListener('click', buyAutoClicker);
document.getElementById('tabUpgradesBtn').addEventListener('click', () => openTab('upgrades'));
document.getElementById('tabMultipliersBtn').addEventListener('click', () => {
    updateMultiplierButtons();
    openTab('multipliers');
});
document.getElementById('tabAutoBtn').addEventListener('click', () => openTab('auto'));

// Инициализация
updateMultiplierButtons();
updateAutoStatus();
updateUI();
openTab('upgrades');