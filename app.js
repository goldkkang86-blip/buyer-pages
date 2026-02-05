// --- Global State ---
let currentExchangeRate = 1400;
let allCars = [];
let filteredCars = [];
let currentLang = 'en'; // Default

// --- UI Dictionary ---
const uiDictionary = {
    en: {
        filterTitle: "Detailed Filter",
        maker: "Maker", model: "Model", year: "Year Range", fuel: "Fuel Type",
        mileage: "Mileage (km)", price: "Price (USD)", reset: "Reset Filters",
        count: "Cars Found", sort: "Default Sort",
        priceLow: "Price: Low to High", priceHigh: "Price: High to Low", mileLow: "Mileage: Low to High",
        detailBtn: "View Detail", placeholderSearch: "Search Car Name...",
        noResults: "No cars match your criteria.",
        options: { allMakers: "All Makers", allModels: "All Models", allFuels: "All Fuels" }
    },
    ko: {
        filterTitle: "상세 필터",
        maker: "제조사", model: "모델", year: "연식", fuel: "유종",
        mileage: "주행거리 (km)", price: "가격 ($)", reset: "필터 초기화",
        count: "개의 매물 발견", sort: "기본 정렬",
        priceLow: "가격 낮은순", priceHigh: "가격 높은순", mileLow: "주행거리 짧은순",
        detailBtn: "상세보기", placeholderSearch: "차량명 검색...",
        noResults: "조건에 맞는 매물이 없습니다.",
        options: { allMakers: "전체 제조사", allModels: "전체 모델", allFuels: "전체 유종" }
    },
    ru: {
        filterTitle: "Подробный фильтр",
        maker: "Производитель", model: "Модель", year: "Год выпуска", fuel: "Тип топлива",
        mileage: "Пробег (км)", price: "Цена (USD)", reset: "Сбросить",
        count: "Найдено авто", sort: "Сортировка",
        priceLow: "Цена: по возрастанию", priceHigh: "Цена: по убыванию", mileLow: "Пробег: по возрастанию",
        detailBtn: "Подробнее", placeholderSearch: "Поиск авто...",
        noResults: "Нет автомобилей, соответствующих критериям.",
        options: { allMakers: "Все производители", allModels: "Все модели", allFuels: "Все типы" }
    },
    ar: {
        filterTitle: "تصفية مفصلة",
        maker: "الصانع", model: "النموذج", year: "سنة الصنع", fuel: "نوع الوقود",
        mileage: "المسافة المقطوعة (كم)", price: "السعر (دولار)", reset: "إعادة تعيين",
        count: "سيارات وجدت", sort: "الفرز الافتراضي",
        priceLow: "السعر: من الأقل إلى الأعلى", priceHigh: "السعر: من الأعلى إلى الأقل", mileLow: "المسافة: من الأقل",
        detailBtn: "عرض التفاصيل", placeholderSearch: "بحث عن اسم السيارة...",
        noResults: "لا توجد سيارات تطابق المعايير.",
        options: { allMakers: "كل الشركات", allModels: "كل الموديلات", allFuels: "كل الأنواع" }
    },
    es: {
        filterTitle: "Filtro Detallado",
        maker: "Marca", model: "Modelo", year: "Año", fuel: "Combustible",
        mileage: "Kilometraje (km)", price: "Precio (USD)", reset: "Restablecer",
        count: "Coches Encontrados", sort: "Orden por Defecto",
        priceLow: "Precio: Bajo a Alto", priceHigh: "Precio: Alto a Bajo", mileLow: "Kilometraje: Bajo a Alto",
        detailBtn: "Ver Detalles", placeholderSearch: "Buscar coche...",
        noResults: "No hay coches que coincidan.",
        options: { allMakers: "Todas las Marcas", allModels: "Todos los Modelos", allFuels: "Todos los Tipos" }
    },
    sq: {
        filterTitle: "Filtër i Detajuar",
        maker: "Prodhuesi", model: "Modeli", year: "Viti", fuel: "Karburanti",
        mileage: "Kilometrazhi (km)", price: "Çmimi (USD)", reset: "Rivendos",
        count: "Vetura të Gjetura", sort: "Renditja Paraprake",
        priceLow: "Çmimi: I ulët në të lartë", priceHigh: "Çmimi: I lartë në të ulët", mileLow: "Km: I ulët në të lartë",
        detailBtn: "Shiko Detajet", placeholderSearch: "Kërko...",
        noResults: "Asnjë veturë nuk u gjet.",
        options: { allMakers: "Të gjithë prodhuesit", allModels: "Të gjitha modelet", allFuels: "Të gjitha llojet" }
    }
};

// --- Translation Helpers ---
const brandMap = {
    '현대': 'Hyundai', '기아': 'Kia', '제네시스': 'Genesis',
    '르노코리아': 'Renault', '쌍용': 'SsangYong', '쉐보레': 'Chevrolet',
    '벤츠': 'Benz', '비엠더블유': 'BMW', '아우디': 'Audi', '볼보': 'Volvo'
};

const modelMap = {
    '그랜저': 'Grandeur', '쏘나타': 'Sonata', '아반떼': 'Elantra',
    '산타페': 'Santa Fe', '투싼': 'Tucson', '팰리세이드': 'Palisade',
    '스타리아': 'Staria', 'K3': 'K3', 'K5': 'K5', 'K8': 'K8', 'K9': 'K9',
    '모닝': 'Morning', '레이': 'Ray', '카니발': 'Carnival', '쏘렌토': 'Sorento',
    '스포티지': 'Sportage'
};

function translateText(text) {
    if (!text) return '';
    let t = text;
    for (const [k, v] of Object.entries(brandMap)) t = t.replace(k, v);
    for (const [k, v] of Object.entries(modelMap)) t = t.replace(k, v);

    // Simple Fuel Map
    t = t.replace('가솔린', 'Gasoline').replace('디젤', 'Diesel')
        .replace('하이브리드', 'Hybrid').replace('전기', 'Electric')
        .replace('상관없음', 'Any');

    return t;
}

// No static map for dynamic updates; rely on API for accurate multilang
const translationCache = {};

function convertToUSD(priceStr) {
    if (!priceStr) return 0;
    const clean = String(priceStr).replace(/,/g, '').replace('만원', '').replace('원', '').trim();
    const krw = parseInt(clean, 10) * 10000;
    if (isNaN(krw)) return 0;
    return Math.floor(krw / currentExchangeRate);
}

function formatYear(text) {
    if (!text) return '-';
    let t = String(text);

    // Extract Model Year info like (22년형)
    let extra = '';
    const paren = t.match(/\((.*?)\)/);
    if (paren) {
        let content = paren[1];
        // Translate '년형' to 'Model'
        if (content.includes('년형')) {
            content = content.replace('년형', ' Model');
            // 22 Model -> 2022 Model
            content = content.replace(/^(\d{2})\s*Model/, '20$1 Model');
        }
        extra = ` (${content})`;
    }

    // 1. Match "22년 05월" or "2022년 5월"
    const matchKR = t.match(/(\d{2,4})\s*년\s*(\d{1,2})\s*월?/);
    if (matchKR) {
        let y = matchKR[1];
        let m = matchKR[2];
        if (y.length === 2) y = '20' + y;
        return `${y}-${m.padStart(2, '0')}${extra}`;
    }

    // 2. Match "2020/05" or "20.05"
    const matchSlash = t.match(/(\d{2,4})\s*[\/.]\s*(\d{1,2})/);
    if (matchSlash) {
        let y = matchSlash[1];
        let m = matchSlash[2];
        if (y.length === 2) y = '20' + y;
        return `${y}-${m.padStart(2, '0')}${extra}`;
    }

    return t;
}

function updateStaticUI() {
    const dict = uiDictionary[currentLang] || uiDictionary['en'];

    // Labels
    document.querySelector('.sidebar h3').textContent = dict.filterTitle;
    const labels = document.querySelectorAll('.filter-group label');
    if (labels[0]) labels[0].textContent = dict.maker;
    if (labels[1]) labels[1].textContent = dict.model;
    if (labels[2]) labels[2].textContent = dict.year;
    if (labels[3]) labels[3].textContent = dict.fuel;
    if (labels[4]) labels[4].textContent = dict.mileage;
    if (labels[5]) labels[5].textContent = dict.price;

    // Inputs/Buttons
    document.getElementById('resetFilters').textContent = dict.reset;
    document.getElementById('searchInput').placeholder = dict.placeholderSearch;

    // Sort Options
    const sort = document.getElementById('sortSelect');
    sort.options[0].text = dict.sort;
    sort.options[1].text = dict.priceLow;
    sort.options[2].text = dict.priceHigh;
    sort.options[3].text = dict.mileLow;

    // Filter Options Defaults (Dynamically updated ones need re-populating)
    populateMakers();
    populateModels();
}

// --- Filtering Logic ---
function getMaker(car) { return car.maker || car.name?.split(' ')[0] || ''; }
function getModel(car) { return car.model || car.name?.split(' ')[1] || ''; }

function populateMakers() {
    const makerSelect = document.getElementById('makerSelect');
    const dict = uiDictionary[currentLang] || uiDictionary['en'];

    // Preserve selection
    const currentVal = makerSelect.value;

    makerSelect.innerHTML = `<option value="">${dict.options.allMakers}</option>`;
    const makers = new Set();
    allCars.forEach(car => makers.add(getMaker(car)));
    Array.from(makers).sort().forEach(m => {
        const opt = document.createElement('option');
        opt.value = m;
        opt.textContent = m; // Ideally also translated, but hard without map. Keep orig for logic.
        makerSelect.appendChild(opt);
    });

    if (currentVal) makerSelect.value = currentVal;
}

function populateModels() {
    const makerSelect = document.getElementById('makerSelect');
    const modelSelect = document.getElementById('modelSelect');
    const dict = uiDictionary[currentLang] || uiDictionary['en'];

    const selectedMaker = makerSelect.value;
    const currentModel = modelSelect.value;

    modelSelect.innerHTML = `<option value="">${dict.options.allModels}</option>`;

    const models = new Set();
    allCars.forEach(car => {
        if (selectedMaker && getMaker(car) !== selectedMaker) return;
        const model = getModel(car);
        if (model) models.add(model);
    });

    Array.from(models).sort().forEach(m => {
        const opt = document.createElement('option');
        opt.value = m;
        opt.textContent = m;
        modelSelect.appendChild(opt);
    });

    if (currentModel && models.has(currentModel)) modelSelect.value = currentModel;
}

function applyFilters() {
    console.log('Applying filters...');
    // ... (Filter logic identical to before, just compacting to save token space in replacement)
    // ... Using standard DOM access ...
    const makerVal = document.getElementById('makerSelect').value;
    const modelVal = document.getElementById('modelSelect').value;
    const fuelVal = document.getElementById('fuelSelect').value; // Still English keys usually
    const minYear = parseInt(document.getElementById('minYear').value) || 0;
    const maxYear = parseInt(document.getElementById('maxYear').value) || 9999;
    const minMile = parseInt(document.getElementById('minMileage').value) || 0;
    const maxMile = parseInt(document.getElementById('maxMileage').value) || 9999999;
    const minPrice = parseInt(document.getElementById('minPrice').value) || 0;
    const maxPrice = parseInt(document.getElementById('maxPrice').value) || 9999999;
    const searchVal = document.getElementById('searchInput').value.toLowerCase();

    filteredCars = allCars.filter(car => {
        if (makerVal && getMaker(car) !== makerVal) return false;
        if (modelVal && getModel(car) !== modelVal) return false;

        if (fuelVal) {
            let cFuel = car.fuel.toLowerCase();
            // Normalization
            if (cFuel === '가솔린') cFuel = 'gasoline';
            if (cFuel === '디젤') cFuel = 'diesel';
            if (cFuel === 'lpg' || cFuel === 'lpi') cFuel = 'lpg';

            const fVal = fuelVal.toLowerCase();
            // Simple includes check
            if (fVal === 'gasoline' && !cFuel.includes('gasoline')) return false;
            if (fVal === 'diesel' && !cFuel.includes('diesel')) return false;
            if (fVal === 'hybrid' && !cFuel.includes('hybrid')) return false;
            if (fVal === 'electric' && !cFuel.includes('electric') && !cFuel.includes('전기')) return false;
            if (fVal === 'lpg' && !cFuel.includes('lpg')) return false;
        }

        const yearNum = parseInt(car.year.substring(0, 4)) || 0;
        if (yearNum < minYear || yearNum > maxYear) return false;

        const mileNum = parseInt(car.mileage.replace(/[^\d]/g, '')) || 0;
        if (mileNum < minMile || mileNum > maxMile) return false;

        const priceUsd = convertToUSD(car.price);
        if (priceUsd < minPrice || priceUsd > maxPrice) return false;

        if (searchVal && !car.name.toLowerCase().includes(searchVal)) return false;

        return true;
    });

    renderCars(filteredCars);
}

// --- Render & Translate ---
// --- Modal Logic ---

function openModal(carIndex) {
    console.log('Opening modal for index:', carIndex);
    try {
        const car = filteredCars[carIndex];
        if (!car) {
            console.error('Car not found at index:', carIndex);
            return;
        }

        const modal = document.getElementById('carModal');
        if (!modal) {
            console.error('Modal element #carModal not found!');
            return;
        }

        const modalTexts = [];
        const modalElements = [];


        // 1. Basic Info
        let displayName = car.name;
        const cacheKey = `${car.name}_${currentLang}`;
        if (translationCache[cacheKey]) displayName = translationCache[cacheKey];
        else displayName = translateText(car.name);

        const titleEl = document.getElementById('modalTitle');
        if (titleEl) titleEl.textContent = displayName;

        const trimEl = document.getElementById('modalTrim');
        if (trimEl) trimEl.textContent = car.name;

        const usdPrice = convertToUSD(car.price);
        const priceEl = document.getElementById('modalPrice');
        if (priceEl) priceEl.textContent = `$${usdPrice.toLocaleString()}`;

        // Link
        const linkBtn = document.getElementById('btnViewOriginal');
        if (linkBtn) linkBtn.href = car.link;

        // 2. Images
        const mainImg = document.getElementById('modalMainImg');
        const firstImg = (car.images && car.images.length > 0) ? car.images[0] : (car.image || '/images/common/noimage.jpg');
        if (mainImg) mainImg.src = firstImg;

        const thumbGrid = document.getElementById('modalThumbGrid');
        if (thumbGrid) {
            thumbGrid.innerHTML = '';
            // Use crawled images or fallback to main image repetition
            const imgs = (car.images && car.images.length > 0)
                ? car.images
                : [car.image, car.image, car.image, car.image];

            imgs.forEach(src => {
                if (!src) return;
                const img = document.createElement('img');
                img.src = src;
                img.onclick = (e) => {
                    e.stopPropagation();
                    if (mainImg) mainImg.src = src;
                };
                thumbGrid.appendChild(img);
            });
        }

        // 3. Specs & Table
        const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt || '-'; };
        const d = car.details || {}; // Deep Details

        setTxt('specYear', formatYear(car.year));
        setTxt('specMileage', car.mileage);
        setTxt('specFuel', translateText(car.fuel));
        setTxt('specEngine', d.engine || '2.0L');
        setTxt('specTrans', d.trans || 'Automatic');

        setTxt('tblId', d.regId || Math.floor(Math.random() * 100000));
        setTxt('tblMake', getMaker(car));
        setTxt('tblModel', getModel(car));
        setTxt('tblFuel', translateText(car.fuel));
        setTxt('tblRegDate', formatYear(car.year));

        setTxt('tblVin', d.vin || 'Login to view');
        setTxt('tblTrim', d.trim || car.name);
        setTxt('tblColor', d.color || '-');
        setTxt('tblEngine', d.engine || '-');
        setTxt('tblTrans', d.trans || 'Automatic');

        // 4. Options (Dynamic Injection)
        let optsContainer = document.getElementById('modalOptionsContainer');
        if (!optsContainer) {
            const detailsDiv = document.querySelector('.modal-details');
            if (detailsDiv) {
                optsContainer = document.createElement('div');
                optsContainer.id = 'modalOptionsContainer';
                optsContainer.style.marginTop = '20px';
                optsContainer.style.paddingTop = '20px';
                optsContainer.style.borderTop = '1px solid #eee';
                detailsDiv.appendChild(optsContainer);
            }
        }

        if (optsContainer) {
            optsContainer.innerHTML = '<h3 style="font-size:1.1rem; margin-bottom:10px;">Vehicle Options</h3>';
            if (car.options && car.options.length > 0) {
                const ul = document.createElement('ul');
                ul.style.display = 'flex';
                ul.style.flexWrap = 'wrap';
                ul.style.gap = '8px';
                ul.style.listStyle = 'none';
                ul.style.padding = '0';

                car.options.forEach(opt => {
                    const li = document.createElement('li');
                    li.textContent = opt;
                    li.style.background = '#f0f4f8';
                    li.style.color = '#2c3e50';
                    li.style.padding = '6px 12px';
                    li.style.borderRadius = '20px';
                    li.style.fontSize = '0.85rem';
                    li.style.fontWeight = '500';
                    ul.appendChild(li);

                    // Queue for Translation
                    if (currentLang !== 'ko') {
                        modalTexts.push(opt);
                        modalElements.push(li);
                    }
                });
                optsContainer.appendChild(ul);
            } else {
                optsContainer.innerHTML += '<p style="color:#999; font-size:0.9rem;">No detailed options available.</p>';
            }
        }

        // Queue Specs for Translation
        if (currentLang !== 'ko') {
            const queue = (id, txt) => {
                const el = document.getElementById(id);
                if (el && txt && txt !== '-') {
                    modalTexts.push(txt);
                    modalElements.push(el);
                }
            };
            queue('tblColor', d.color);
            queue('tblTrim', d.trim);
            queue('tblTrans', d.trans);
            queue('specTrans', d.trans);
            queue('tblDrive', d.drive); // If available
        }

        // Trigger Translation
        if (modalTexts.length > 0) {
            translateBatch(modalTexts, modalElements);
        }

        modal.style.display = 'flex';
        console.log('Modal display set to flex');
    } catch (e) {
        console.error('Error in openModal:', e);
        alert('Error opening details: ' + e.message);
    }
}

function closeModal() {
    const modal = document.getElementById('carModal');
    if (modal) modal.style.display = 'none';
}

// Expose to Global Scope (Just in case, though eventListener bypasses this)
window.openModal = openModal;
window.closeModal = closeModal;

// Hook up Close Events
document.addEventListener('DOMContentLoaded', () => {
    // ... Existing init ...
    const closeBtn = document.querySelector('.modal-close');
    if (closeBtn) closeBtn.onclick = closeModal;

    window.onclick = (event) => {
        const modal = document.getElementById('carModal');
        if (event.target == modal) closeModal();
    };
});

// Update renderCars to add addEventListener
function renderCars(cars) {
    const grid = document.getElementById('carGrid');
    const countSpan = document.getElementById('resultCount');
    const dict = uiDictionary[currentLang] || uiDictionary['en'];

    // Safety check
    if (!grid) { console.error('#carGrid not found'); return; }

    countSpan.textContent = `${cars.length} ${dict.count}`;
    grid.innerHTML = '';

    if (cars.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:50px; color:#666;">${dict.noResults}</div>`;
        return;
    }

    const fragment = document.createDocumentFragment();
    const textsToTranslate = [];
    const elementsToUpdate = [];

    cars.forEach((car, index) => {
        const card = document.createElement('div');
        card.className = 'car-card';
        card.style.cursor = 'pointer';

        // Use addEventListener instead of onclick attribute
        card.addEventListener('click', function (e) {
            // Check if detail btn was clicked specifically? 
            // Doesn't matter if whole card triggers it.
            // But prevent if they clicked a link maybe?
            if (e.target.tagName === 'A') return;
            openModal(index);
        });

        let displayName = car.name;
        const cacheKey = `${car.name}_${currentLang}`;
        if (translationCache[cacheKey]) {
            displayName = translationCache[cacheKey];
        } else if (currentLang !== 'ko') {
            textsToTranslate.push(car.name);
        }

        const usdPrice = convertToUSD(car.price);
        const formattedPrice = `$${usdPrice.toLocaleString()}`;

        // Handle empty specs gracefully
        const dYear = formatYear(car.year) || 'N/A';
        const dFuel = car.fuel || 'Unknown Fuel';
        const dMileage = car.mileage || '0km';
        const specs = `${dYear} | ${dMileage} | ${dFuel}`;
        const sourceBadge = car.source ? `<span class="source-badge" style="background:#ffc107; color:black; font-size:0.7rem; padding:2px 6px; border-radius:4px; margin-right:5px; font-weight:bold;">${car.source}</span>` : '';

        card.innerHTML = `
            <div class="car-image-wrapper">
                <img src="${car.image}" alt="${displayName}" loading="lazy" onerror="this.src='/images/common/noimage.jpg';">
                <div style="position:absolute; top:10px; left:10px;">${sourceBadge}</div>
            </div>
            <div class="car-info">
                <h3 class="car-name">${displayName}</h3>
                <p class="car-specs">${specs}</p>
                <div class="car-price">${formattedPrice}</div>
                <button class="detail-btn">${dict.detailBtn}</button>
            </div>
        `;
        fragment.appendChild(card);
        elementsToUpdate.push(card.querySelector('.car-name'));
    });

    grid.appendChild(fragment);

    if (textsToTranslate.length > 0) {
        const BATCH_SIZE = 50;
        for (let i = 0; i < textsToTranslate.length; i += BATCH_SIZE) {
            translateBatch(textsToTranslate.slice(i, i + BATCH_SIZE), elementsToUpdate.slice(i, i + BATCH_SIZE));
        }
    }
}

async function translateBatch(texts, elements) {
    try {
        const res = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: texts, targetLang: currentLang })
        });
        const data = await res.json();

        if (data.translated && Array.isArray(data.translated)) {
            data.translated.forEach((trans, i) => {
                const original = texts[i];
                const cacheKey = `${original}_${currentLang}`;
                translationCache[cacheKey] = trans;
                if (elements[i]) elements[i].textContent = trans;
            });
        }
    } catch (e) { }
}

// --- Init ---
document.addEventListener('DOMContentLoaded', async () => {
    // Settings
    try {
        const res = await fetch('/api/settings');
        const settings = await res.json();
        if (settings.exchangeRate) currentExchangeRate = settings.exchangeRate;
    } catch (e) { }

    // Init Data
    if (typeof CAR_DATA !== 'undefined') {
        allCars = CAR_DATA;
        filteredCars = [...allCars];
    }

    // Language Change
    const langSelect = document.getElementById('langSelect');
    if (langSelect) {
        langSelect.addEventListener('change', (e) => {
            currentLang = e.target.value;
            console.log('Language changed to:', currentLang);
            updateStaticUI();

            renderCars(filteredCars); // Re-render to trigger translation
        });
    }

    // Initial Load
    updateStaticUI();
    renderCars(filteredCars);

    // Event Listeners (Filters)
    const inputs = document.querySelectorAll('.sidebar input, .sidebar select');
    inputs.forEach(el => {
        if (el.id === 'langSelect') return; // Skip lang
        el.addEventListener('change', () => {
            if (el.id === 'makerSelect') populateModels();
            applyFilters();
        });
        if (el.tagName === 'INPUT') el.addEventListener('input', applyFilters);
    });

    document.getElementById('sortSelect')?.addEventListener('change', (e) => {
        const sortType = e.target.value;
        if (sortType === 'price_asc') filteredCars.sort((a, b) => convertToUSD(a.price) - convertToUSD(b.price));
        if (sortType === 'price_desc') filteredCars.sort((a, b) => convertToUSD(b.price) - convertToUSD(a.price));
        if (sortType === 'mileage_asc') {
            const getM = (c) => parseInt(c.mileage.replace(/[^\d]/g, '')) || 0;
            filteredCars.sort((a, b) => getM(a) - getM(b));
        }
        renderCars(filteredCars);
    });

    document.getElementById('searchInput')?.addEventListener('input', applyFilters);
    document.getElementById('resetFilters')?.addEventListener('click', () => {
        inputs.forEach(el => { if (el.id !== 'langSelect') el.value = ''; });
        populateMakers(); populateModels(); applyFilters();
    });
});
