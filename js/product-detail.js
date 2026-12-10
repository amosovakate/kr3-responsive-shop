document.addEventListener('DOMContentLoaded', () => {
    const dialog = document.getElementById('product-detail-dialog');
    const closeBtn = document.getElementById('close-detail-dialog');
    
    const titleEl = document.getElementById('dialog-product-title');
    const imageWrapper = document.getElementById('dialog-product-image-wrapper');
    const descEl = document.getElementById('dialog-product-description');
    const specsEl = document.getElementById('dialog-product-specs');
    const priceEl = document.getElementById('dialog-product-price');
    const addToCartBtn = document.getElementById('add-to-cart-from-dialog');

    let currentProduct = null;

    // База характеристик (оставляем вашу)
const productData = {
        "Клавиатура": { specs: "<strong>Тип:</strong> Механическая<br><strong>Подсветка:</strong> RGB<br><strong>Переключатели:</strong> Red Switch<br><strong>Подключение:</strong> USB Type-C<br><strong>Гарантия:</strong> 12 месяцев" },
        "Мышка": { specs: "<strong>Тип:</strong> Беспроводная<br><strong>Сенсор:</strong> Оптический 16000 DPI<br><strong>Питание:</strong> 2 батарейки AAA<br><strong>Кнопки:</strong> 6 программируемых<br><strong>Гарантия:</strong> 12 месяцев" },
        "Зарядное устройство для ноутбука": { specs: "<strong>Мощность:</strong> 65 Вт<br><strong>Разъем:</strong> USB-C<br><strong>Защита:</strong> От перегрева<br><strong>Вес:</strong> 200 г<br><strong>Гарантия:</strong> 6 месяцев" },
        "Наушники с микрофоном": { specs: "<strong>Тип:</strong> Накладные<br><strong>Микрофон:</strong> С шумоподавлением<br><strong>Подключение:</strong> Bluetooth 5.0<br><strong>Время работы:</strong> До 20 часов<br><strong>Гарантия:</strong> 12 месяцев" },
        "Веб-камера Full HD": { specs: "<strong>Разрешение:</strong> 1080p (Full HD)<br><strong>Микрофон:</strong> Встроенный стерео<br><strong>Угол обзора:</strong> 90 градусов<br><strong>Гарантия:</strong> 12 месяцев" },
        "Коврик для мыши": { specs: "<strong>Размер:</strong> 80×30 см<br><strong>Материал:</strong> Ткань + резина<br><strong>Края:</strong> Прошитые<br><strong>Гарантия:</strong> 3 месяца" },
        "Монитор": { specs: "<strong>Диагональ:</strong> 24 дюйма<br><strong>Разрешение:</strong> 1920x1080 (Full HD)<br><strong>Матрица:</strong> IPS<br><strong>Частота:</strong> 75 Гц<br><strong>Гарантия:</strong> 24 месяца" },
        "Системный блок": { specs: "<strong>Процессор:</strong> Intel Core i5<br><strong>ОЗУ:</strong> 16 ГБ<br><strong>Накопитель:</strong> SSD 512 ГБ<br><strong>ОС:</strong> Windows 11<br><strong>Гарантия:</strong> 12 месяцев" },
        "Роутер": { specs: "<strong>Стандарт:</strong> Wi-Fi 6 (802.11ax)<br><strong>Диапазоны:</strong> 2.4 ГГц + 5 ГГц<br><strong>Скорость:</strong> До 3000 Мбит/с<br><strong>Порты:</strong> 4x LAN<br><strong>Гарантия:</strong> 12 месяцев" },
        "Колонки": { specs: "<strong>Тип:</strong> 2.0<br><strong>Мощность:</strong> 20 Вт<br><strong>Частотный диапазон:</strong> 40 Гц – 20 кГц<br><strong>Подключение:</strong> 3.5 мм / USB<br><strong>Гарантия:</strong> 12 месяцев" },
        "Микрофон": { specs: "<strong>Тип:</strong> Конденсаторный<br><strong>Подключение:</strong> USB<br><strong>Направленность:</strong> Кардиоида<br><strong>Частота дискретизации:</strong> 48 кГц<br><strong>Гарантия:</strong> 6 месяцев" },
        "Подставка для ноутбука": { specs: "<strong>Материал:</strong> Алюминий<br><strong>Макс. диагональ:</strong> До 17 дюймов<br><strong>Регулировка:</strong> 6 уровней наклона<br><strong>Вес:</strong> 700 г<br><strong>Гарантия:</strong> 6 месяцев" },
    };

    // Ищем кнопки "Подробнее" (мы дали им класс open-detail-btn)
    const detailButtons = document.querySelectorAll('.open-detail-btn');

    detailButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Находим карточку товара
            const card = e.target.closest('.product-card');
            
            // Собираем данные
            const name = card.querySelector('.product-card__title').textContent.trim();
            const desc = card.querySelector('.product-card__description').textContent;
            // Берем блок с ценой
            const priceBlock = card.querySelector('.product-card__price');
            let priceText = '';

            // Если внутри блока есть тег span (зачеркнутая старая цена), берем текст после него
            if (priceBlock.querySelector('span')) {
                priceText = priceBlock.lastChild.textContent.trim();
            } else {
                priceText = priceBlock.textContent.trim();
            }
            
            // Картинка
            const imgEl = card.querySelector('.product-card__image');
            const imgSrc = imgEl ? imgEl.getAttribute('src') : 'images/pic1.png';

            // Сохраняем для корзины
            currentProduct = {
                name: name,
                price: parseInt(priceText.replace(/[^\d]/g, '')), // Берем последние 4 цифры (актуальную цену)
                img: imgSrc.split('/').pop()
            };

            // Заполняем окно
            titleEl.textContent = name;
            descEl.textContent = desc;
            priceEl.textContent = priceText;
            
            // Характеристики (если есть в базе)
            if (productData[name]) {
                specsEl.innerHTML = productData[name].specs;
            } else {
                specsEl.innerHTML = "<em>Характеристики уточняются.</em>";
            }

            imageWrapper.innerHTML = `<img src="${imgSrc}" alt="${name}" style="max-height: 180px; max-width: 100%; object-fit: contain;">`;
            imageWrapper.style.backgroundColor = "#f4f4f4";

            addToCartBtn.textContent = 'Добавить в корзину';
            addToCartBtn.style.backgroundColor = '';
            addToCartBtn.disabled = false;

            dialog.showModal();
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => dialog.close());
    }

    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', () => {
            if (currentProduct) {
                let cart = JSON.parse(localStorage.getItem('shoply-cart')) || [];
                cart.push(currentProduct);
                localStorage.setItem('shoply-cart', JSON.stringify(cart));

                const cartCountSpan = document.getElementById('cart-count');
                if (cartCountSpan) cartCountSpan.textContent = cart.length;

                addToCartBtn.textContent = 'Добавлено ✓';
                addToCartBtn.style.backgroundColor = '#168a2f';
                addToCartBtn.disabled = true;

                setTimeout(() => {
                    dialog.close();
                }, 1500);
            }
        });
    }
});

