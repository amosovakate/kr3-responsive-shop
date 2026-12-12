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
        "Букет роз": { specs: "<strong>Состав:</strong> 15 красных роз<br><strong>Упаковка:</strong> Крафт<br><strong>Высота:</strong> 50 см<br><strong>Стойкость:</strong> До 7 дней<br><strong>Доставка:</strong> От 2 часов" },
        "Тюльпаны": { specs: "<strong>Состав:</strong> 25 тюльпанов<br><strong>Упаковка:</strong> Пленка/Крафт<br><strong>Высота:</strong> 40 см<br><strong>Стойкость:</strong> До 5 дней<br><strong>Доставка:</strong> От 2 часов" },
        "Пионы в коробке": { specs: "<strong>Состав:</strong> 15 пионов<br><strong>Упаковка:</strong> Шляпная коробка<br><strong>Высота:</strong> 30 см<br><strong>Стойкость:</strong> До 5 дней<br><strong>Доставка:</strong> От 2 часов" },
        "Подсолнухи": { specs: "<strong>Состав:</strong> 7 подсолнухов<br><strong>Упаковка:</strong> Крафт<br><strong>Высота:</strong> 60 см<br><strong>Стойкость:</strong> До 7 дней<br><strong>Доставка:</strong> От 2 часов" },
        "Монобукет гортензий": { specs: "<strong>Состав:</strong> 3 ветки гортензии<br><strong>Упаковка:</strong> Крафт<br><strong>Высота:</strong> 45 см<br><strong>Стойкость:</strong> До 7 дней<br><strong>Доставка:</strong> От 2 часов" }, // <--- ИСПРАВЛЕНО
        "Хризантемы": { specs: "<strong>Состав:</strong> 9 хризантем<br><strong>Упаковка:</strong> Пленка<br><strong>Высота:</strong> 50 см<br><strong>Стойкость:</strong> До 10 дней<br><strong>Доставка:</strong> От 2 часов" },
        "Авторский букет": { specs: "<strong>Состав:</strong> Сезонные цветы<br><strong>Упаковка:</strong> Дизайнерская<br><strong>Высота:</strong> 55 см<br><strong>Стойкость:</strong> До 7 дней<br><strong>Доставка:</strong> От 2 часов" },
        "Букет ромашек «Летний»": { specs: "<strong>Состав:</strong> 15 ромашек<br><strong>Упаковка:</strong> Пленка<br><strong>Высота:</strong> 40 см<br><strong>Стойкость:</strong> До 5 дней<br><strong>Доставка:</strong> От 2 часов" },
        "Орхидея": { specs: "<strong>Состав:</strong> Фаленопсис<br><strong>Упаковка:</strong> Керамический горшок<br><strong>Высота:</strong> 60 см<br><strong>Стойкость:</strong> До 3 месяцев<br><strong>Доставка:</strong> От 2 часов" },
        "Свадебный букет": { specs: "<strong>Состав:</strong> Белые розы, эустома<br><strong>Упаковка:</strong> Атласная лента<br><strong>Высота:</strong> 35 см<br><strong>Стойкость:</strong> До 5 дней<br><strong>Доставка:</strong> От 2 часов" },
        "Тюльпаны на 8 марта": { specs: "<strong>Состав:</strong> 15 тюльпанов, мимоза<br><strong>Упаковка:</strong> Крафт<br><strong>Высота:</strong> 40 см<br><strong>Стойкость:</strong> До 5 дней<br><strong>Доставка:</strong> От 2 часов" },
        "Открытка": { specs: "<strong>Тип:</strong> Поздравительная<br><strong>Материал:</strong> Картон<br><strong>Размер:</strong> 10x15 см<br><strong>Дизайн:</strong> На выбор<br><strong>Доставка:</strong> От 2 часов" },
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
            if (priceBlock.querySelector('span')) {
                // Берем текст, который идет после <span> (актуальная цена)
                priceText = priceBlock.childNodes[priceBlock.childNodes.length - 1].textContent.trim();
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
            
            // Ищем характеристики по совпадению ключа
            let foundSpecs = null;
            for (let key in productData) {
                // Если название товара содержит ключ из базы (или наоборот)
                if (name.includes(key) || key.includes(name)) {
                    foundSpecs = productData[key].specs;
                    break;
                }
            }

            if (foundSpecs) {
                specsEl.innerHTML = foundSpecs;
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

