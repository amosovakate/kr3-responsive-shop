document.addEventListener('DOMContentLoaded', () => {
    // Получаем избранное из localStorage (или пустой массив)
    let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    
    const wishlistCountSpan = document.getElementById('wishlist-count');
    const wishlistButtons = document.querySelectorAll('.wishlist-btn');
    
    // Элементы модального окна
    const wishlistLink = document.getElementById('wishlist-link');
    const wishlistDialog = document.getElementById('wishlist-dialog');
    const closeWishlistBtn = document.getElementById('close-wishlist-btn');
    const wishlistItemsContainer = document.getElementById('wishlist-items-container');
    const wishlistEmptyMsg = document.getElementById('wishlist-empty-msg');

    // База данных товаров (для отображения в избранном)
    const productsDB = {
        "Букет роз": { price: "3500 руб.", img: "images/pic1.png" },
        "Тюльпаны": { price: "2200 руб.", img: "images/pic2.png" },
        "Пионы в коробке": { price: "4800 руб.", img: "images/pic3.png" },
        "Подсолнухи": { price: "1800 руб.", img: "images/pic4.png" },
        "Монобукет гортензий": { price: "3900 руб.", img: "images/pic5.png" },
        "Хризантемы": { price: "1500 руб.", img: "images/pic6.png" },
        "Авторский букет": { price: "5200 руб.", img: "images/pic7.png" },
        "Букет ромашек «Летний»": { price: "1200 руб.", img: "images/pic8.png" },
        "Орхидея": { price: "2500 руб.", img: "images/pic9.png" },
        "Свадебный букет": { price: "6000 руб.", img: "images/pic10.png" },
        "Тюльпаны на 8 марта": { price: "2800 руб.", img: "images/pic11.png" },
        "Открытка": { price: "200 руб.", img: "images/pic12.png" }
    };

    // 1. Обновление счетчика
    function updateCount() {
        if (wishlistCountSpan) {
            wishlistCountSpan.textContent = wishlist.length;
        }
    }

    // 2. Обновление внешнего вида сердечек на карточках
    function updateButtonStates() {
        wishlistButtons.forEach(btn => {
            const productId = btn.getAttribute('data-id');
            if (wishlist.includes(productId)) {
                btn.classList.add('active');
                btn.textContent = '❤️';
            } else {
                btn.classList.remove('active');
                btn.textContent = '🤍';
            }
        });
    }

    // 3. Отрисовка списка внутри модального окна
    function renderWishlistModal() {
        if (!wishlistItemsContainer) return;

        // Очищаем контейнер
        wishlistItemsContainer.innerHTML = '';

        if (wishlist.length === 0) {
            wishlistItemsContainer.innerHTML = '<p class="wishlist-empty">В избранном пока пусто.</p>';
            return;
        }

        // Проходимся по массиву избранного и создаем HTML
        wishlist.forEach(productName => {
            const product = productsDB[productName];
            if (!product) return;

            const itemHTML = `
                <div class="wishlist-item">
                    <img src="${product.img}" alt="${productName}" class="wishlist-item__img">
                    <div class="wishlist-item__info">
                        <h3 class="wishlist-item__title">${productName}</h3>
                        <p class="wishlist-item__price">${product.price}</p>
                    </div>
                    <button class="wishlist-item__remove" data-id="${productName}" aria-label="Удалить">🗑️</button>
                </div>
            `;
            wishlistItemsContainer.insertAdjacentHTML('beforeend', itemHTML);
        });

        // Добавляем обработчики на кнопки удаления (корзинки) внутри окна
        const removeBtns = wishlistItemsContainer.querySelectorAll('.wishlist-item__remove');
        removeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                // Удаляем из массива
                wishlist = wishlist.filter(item => item !== id);
                localStorage.setItem('wishlist', JSON.stringify(wishlist));
                
                // Обновляем всё
                updateCount();
                updateButtonStates();
                renderWishlistModal(); // Перерисовываем окно
            });
        });
    }

    // Инициализация при загрузке страницы
    updateCount();
    updateButtonStates();

    // Обработчик клика по сердечку на карточке товара
    wishlistButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault(); 
            const productId = btn.getAttribute('data-id');

            if (wishlist.includes(productId)) {
                wishlist = wishlist.filter(id => id !== productId);
            } else {
                wishlist.push(productId);
            }

            localStorage.setItem('wishlist', JSON.stringify(wishlist));
            
            updateCount();
            updateButtonStates();
        });
    });

    // Открытие модального окна по клику на сердечко в шапке
    if (wishlistLink && wishlistDialog) {
        wishlistLink.addEventListener('click', (e) => {
            e.preventDefault(); // Отменяем переход по ссылке "#"
            renderWishlistModal(); // Отрисовываем актуальный список
            wishlistDialog.showModal(); // Открываем окно
        });
    }

    // Закрытие модального окна по крестику
    if (closeWishlistBtn && wishlistDialog) {
        closeWishlistBtn.addEventListener('click', () => {
            wishlistDialog.close();
        });
    }
    
    // Закрытие по клику на затемненный фон
    if (wishlistDialog) {
        wishlistDialog.addEventListener('click', (e) => {
            if (e.target === wishlistDialog) {
                wishlistDialog.close();
            }
        });
    }
});