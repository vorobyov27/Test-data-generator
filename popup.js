// --- ЛОГИКА ГЕНЕРАТОРА CPF ---

/**
 * Генерирует массив из 9 случайных цифр для основной части CPF.
 */
function generateBaseNumbers() {
    const base = [];
    for (let i = 0; i < 9; i++) {
        base.push(Math.floor(Math.random() * 10));
    }
    // Проверка на одинаковые цифры
    const isAllSame = base.every(digit => digit === base[0]);
    if (isAllSame) {
        base[8] = (base[8] + 1) % 10;
    }
    return base;
}

/**
 * Вычисляет контрольную цифру для CPF.
 */
function calculateVerifierDigit(digits) {
    let sum = 0;
    let weight = digits.length + 1; 

    for (const digit of digits) {
        sum += digit * weight;
        weight--;
    }

    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
}

/**
 * Генерирует валидный CPF в виде строки.
 */
function generateCPF(formatted = true) {
    const baseNumbers = generateBaseNumbers();
    const dv1 = calculateVerifierDigit(baseNumbers);
    const withDv1 = [...baseNumbers, dv1];
    const dv2 = calculateVerifierDigit(withDv1);
    const cpfNumbers = [...withDv1, dv2].join('');

    if (formatted) {
        return cpfNumbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }
    return cpfNumbers;
}

// --- ЛОГИКА ГЕНЕРАТОРА СНИЛС ---

/**
 * Вычисляет контрольную сумму для первых 9 цифр СНИЛС.
 */
function calculateSnilsCheckSum(snilsBase) {
    let sum = 0;
    let weight = 9;
    
    for (let i = 8; i >= 0; i--) {
        sum += parseInt(snilsBase[i]) * weight;
        weight--;
    }
    
    if (sum < 100) {
        return sum;
    } 
    
    if (sum === 100 || sum === 101) {
        return 0; // Контрольные цифры: 00
    }

    let remainder = sum % 101;
    
    if (remainder < 100) {
        return remainder;
    } else { // remainder === 100
        return 0; // Контрольные цифры: 00
    }
}

/**
 * Генерирует валидный СНИЛС.
 */
function generateSNILS(formatted = true) {
    let snilsBaseDigits = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
    
    // Устанавливаем минимальное значение для первого блока
    snilsBaseDigits[0] = Math.floor(Math.random() * 8) + 1; 
    
    let snilsBase = snilsBaseDigits.join('');
    
    const checkSum = calculateSnilsCheckSum(snilsBase);
    
    const checkSumStr = String(checkSum).padStart(2, '0');
    
    const fullSnils = snilsBase + checkSumStr;

    if (formatted) {
        // Форматирование: XXX-XXX-XXX XX
        return fullSnils.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1-$2-$3 $4');
    }

    return fullSnils;
}

// --- ЛОГИКА ГЕНЕРАТОРА КРЕДИТНЫХ КАРТ ---

/**
 * Реализация алгоритма Луна для проверки или генерации номера карты.
 */
function generateLuhnNumber(prefix, length) {
    let card = prefix;
    
    while (card.length < length - 1) {
        card += Math.floor(Math.random() * 10);
    }
    
    let sum = 0;
    let parity = card.length % 2;
    
    for (let i = card.length - 1; i >= 0; i--) {
        let digit = parseInt(card.charAt(i));
        
        if (i % 2 === parity) {
            digit *= 2;
        }
        
        if (digit > 9) {
            digit -= 9;
        }
        
        sum += digit;
    }
    
    const checkDigit = (sum * 9) % 10;
    return card + checkDigit;
}

/**
 * Генерирует тестовую карту.
 */
function generateCardData(type) {
    let prefix = '';
    let length = 16;
    let cardType = '';

    if (type === 'visa') {
        prefix = '4';
        cardType = 'VISA';
    } else if (type === 'mastercard') {
        const mastercardPrefixes = ['51', '52', '53', '54', '55'];
        prefix = mastercardPrefixes[Math.floor(Math.random() * mastercardPrefixes.length)];
        cardType = 'MASTERCARD';
    } else {
        return null;
    }

    const cardNumber = generateLuhnNumber(prefix, length);

    // Случайное имя и фамилия
    const firstNames = ["ALBERT", "ALEXANDER", "IHAR", "MARIA", "ELENA", "ANNA", "TIMOTY", "ADA", "KEANU", "PAULO", "LUIS", "FRIDA", "EMMA", "MARTIN", "BRENDAN", "BILLY"];
    const lastNames = ["HOFMANN", "PERELMAN", "LYRI", "LOVELACE", "REEVES", "STONE", "ALVARES", "SMITH", "SORENTINO", "FIGO", "BERGMAN", "MCDONAGH", "GLEESON", "HERRINGTON"];
    const ownerName = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
    
    // Срок действия: следующий месяц + случайный год в пределах 5 лет
    const today = new Date();
    const currentYear = today.getFullYear() % 100;
    const currentMonth = today.getMonth() + 1;
    
    const expMonth = String((currentMonth % 12) + 1).padStart(2, '0');
    const expYear = String(currentYear + Math.floor(Math.random() * 5) + 1).slice(-2);
    const expiryDate = `${expMonth}/${expYear}`;
    
    // Код безопасности (CVV/CVC): 3 случайные цифры
    const securityCode = String(Math.floor(Math.random() * 900) + 100);
    
    return {
        type: cardType,
        number: cardNumber.replace(/(\d{4})(?=\d)/g, '$1 '),
        owner: ownerName,
        expiry: expiryDate,
        cvv: securityCode,
        rawNumber: cardNumber // Неформатированный номер для копирования
    };
}

// --- ЛОГИКА КОНВЕРТЕРА TIMESTAMP ---

/**
 * Конвертирует метку времени (timestamp) в читабельный формат.
 */
function convertTimestamp(timestamp) {
    // Если timestamp короткий (вероятно, в секундах), умножаем на 1000.
    if (String(timestamp).length < 13) {
        timestamp *= 1000;
    }

    const date = new Date(timestamp);
    
    // Функция форматирования: ДД-ММ-ГГГГ ЧЧ:ММ:СС:МС
    const formatter = (d, timeZone) => {
        const options = {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hourCycle: 'h23',
            timeZone: timeZone
        };
        
        // Получаем отформатированную дату (ДД/ММ/ГГГГ, ЧЧ:ММ:СС)
        let formatted = d.toLocaleString('en-GB', options); 
        
        // Заменяем разделители, чтобы получить ДД-ММ-ГГГГ ЧЧ:ММ:СС
        formatted = formatted.replace(/(\d{2})\/(\d{2})\/(\d{4}), (\d{2}:\d{2}:\d{2})/, '$1-$2-$3 $4');

        // Добавляем миллисекунды вручную
        const ms = String(d.getMilliseconds()).padStart(3, '0');
        return `${formatted}:${ms}`;
    };

    // 1. Формат для системного часового пояса
    const systemDate = formatter(date, undefined); 
    const systemTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    
    // 2. Формат для GMT+0 (UTC)
    const gmtDate = formatter(date, 'UTC');

    return {
        currentTimestamp: Date.now(),
        system: `${systemDate} (${systemTimeZone})`,
        gmt: `${gmtDate} (GMT+0 / UTC)`
    };
}


// --- ЛОГИКА ИНТЕРФЕЙСА ---

document.addEventListener('DOMContentLoaded', () => {
    // --- Получение элементов DOM ---
    const typeSelect = document.getElementById('generatorType');
    const singleOutput = document.getElementById('singleOutput');
    const cardOutput = document.getElementById('cardOutput');
    const timestampOutput = document.getElementById('timestampOutput');
    
    const dataOutput = document.getElementById('dataOutput');
    const dataLabel = document.getElementById('dataLabel');

    const currentTimestampValue = document.getElementById('currentTimestampValue');
    const inputTimestamp = document.getElementById('inputTimestamp');
    const systemTimeValue = document.getElementById('systemTimeValue');
    const gmtTimeValue = document.getElementById('gmtTimeValue');
    const generateBtn = document.getElementById('generateButton');

    const cardNumberDiv = document.getElementById('cardNumber');
    
    // --- Функции интерфейса ---

    // Функция переключения отображения
    function updateLayout(type) {
        singleOutput.style.display = (type === 'cpf' || type === 'snils') ? 'block' : 'none';
        cardOutput.style.display = (type === 'visa' || type === 'mastercard') ? 'block' : 'none';
        timestampOutput.style.display = (type === 'timestamp') ? 'block' : 'none';
        generateBtn.style.display = (type !== 'timestamp') ? 'block' : 'none';
    }

    // Обработка логики конвертера Timestamp
    function handleTimestampConversion(inputValue) {
        let ts = inputValue ? parseInt(inputValue) : Date.now();
        
        if (isNaN(ts) || ts <= 0) {
            systemTimeValue.textContent = 'Invalid Timestamp';
            gmtTimeValue.textContent = 'Invalid Timestamp';
            currentTimestampValue.textContent = Date.now();
            return;
        }

        const result = convertTimestamp(ts);
        
        currentTimestampValue.textContent = Date.now();
        systemTimeValue.textContent = result.system;
        gmtTimeValue.textContent = result.gmt;
    }

    // Главная функция для генерации/конвертации
    function generateAndCopyData() {
        const type = typeSelect.value;
        updateLayout(type);

        if (type === 'timestamp') {
            // Для Timestamp конвертера: конвертируем текущее время, если поле ввода пусто
            handleTimestampConversion(inputTimestamp.value);
            return;
        }

        let rawDataToCopy = '';
        
        if (type === 'cpf') {
            rawDataToCopy = generateCPF(false);
            dataOutput.textContent = generateCPF(true);
            dataLabel.textContent = 'Generated CPF';
        } else if (type === 'snils') {
            rawDataToCopy = generateSNILS(false);
            dataOutput.textContent = generateSNILS(true);
            dataLabel.textContent = 'Generated SNILS';
        } else if (type === 'visa' || type === 'mastercard') {
            const card = generateCardData(type);
            
            document.getElementById('cardNumber').textContent = card.number;
            document.getElementById('cardOwner').textContent = card.owner;
            document.getElementById('cardExpiry').textContent = card.expiry;
            document.getElementById('cardCVV').textContent = card.cvv;
            
            // Копируем неформатированный номер карты
            navigator.clipboard.writeText(card.rawNumber); 
            
            // Визуальный отклик для номера карты
            document.getElementById('cardNumber').style.backgroundColor = '#d4edda';
            setTimeout(() => document.getElementById('cardNumber').style.backgroundColor = 'white', 500);

            return;
        }
        
        // Копирование неформатированных данных для CPF/СНИЛС
        navigator.clipboard.writeText(rawDataToCopy)
            .then(() => {
                dataOutput.style.backgroundColor = '#d4edda'; 
                setTimeout(() => dataOutput.style.backgroundColor = 'white', 500);
            });
    }

    // --- Привязка обработчиков событий ---
    
    generateBtn.addEventListener('click', generateAndCopyData);
    typeSelect.addEventListener('change', generateAndCopyData);
    
    // Обработчик для поля ввода Timestamp
    inputTimestamp.addEventListener('input', () => {
        handleTimestampConversion(inputTimestamp.value);
    });

    // Обработчик для копирования по клику на поле с данными
    document.getElementById('outputContainer').addEventListener('click', (event) => {
        const target = event.target;
        
        if (target.classList.contains('card-value') || target.id === 'dataOutput' || target.classList.contains('ts-value')) {
            let textToCopy = target.textContent;
            
            if (target.id === 'dataOutput') {
                // Удаляем форматирование для CPF/СНИЛС
                textToCopy = textToCopy.replace(/[\.|\-|\s]/g, ''); 
            } else if (target.classList.contains('ts-value') && target.id !== 'inputTimestamp') {
                // Для форматированной даты и текущего timestamp, копируем весь текст
                // Ничего не делаем, textToCopy уже содержит target.textContent
            }
            
            navigator.clipboard.writeText(textToCopy);
            
            // Визуальный отклик
            target.style.backgroundColor = '#d4edda'; 
            setTimeout(() => target.style.backgroundColor = 'white', 500);
        }
    });

    // Генерируем при первой загрузке
    generateAndCopyData(); 
});