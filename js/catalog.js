document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('filters-form');
    const categoryCheckboxes = document.querySelectorAll('input[name="category"]');
    const priceFrom = document.getElementById('price-from');
    const priceTo = document.getElementById('price-to');
    const sortSelect = document.getElementById('sort-select');
    const resetBtn = document.getElementById('reset-filters');
    
    // Элементы фильтров
    const inStockCheckbox = document.getElementById('in-stock');
    const onSaleCheckbox = document.getElementById('on-sale');
    
    const productsGrid = document.querySelector('.products-grid');
    const productCards = Array.from(document.querySelectorAll('.product-card'));

    function applyFiltersAndSort() {
        // 1. Категории (собираем только отмеченные)
        const selectedCategories = Array.from(categoryCheckboxes)
            .filter(cb => cb.checked)
            .map(cb => cb.value);

        // 2. Цена
        const minPrice = priceFrom.value ? parseInt(priceFrom.value) : 0;
        const maxPrice = priceTo.value ? parseInt(priceTo.value) : Infinity;

        // 3. Наличие и Скидка
        const onlyInStock = inStockCheckbox.checked;
        const onlyOnSale = onSaleCheckbox.checked;

        // 4. Фильтрация
        let visibleCards = productCards.filter(card => {
            const cardCategory = card.getAttribute('data-category');
            const cardPrice = parseInt(card.getAttribute('data-price'));
            const cardStock = card.getAttribute('data-stock') === 'true';
            const cardSale = card.getAttribute('data-sale') === 'true';

            // Категория (если выбрана хотя бы одна)
            if (selectedCategories.length > 0 && !selectedCategories.includes(cardCategory)) return false;
            
            // Цена
            if (cardPrice < minPrice || cardPrice > maxPrice) return false;

            // Наличие
            if (onlyInStock && !cardStock) return false;

            // Скидка
            if (onlyOnSale && !cardSale) return false;

            return true;
        });

        // 5. Сортировка
        const sortValue = sortSelect.value;
        visibleCards.sort((a, b) => {
            const priceA = parseInt(a.getAttribute('data-price'));
            const priceB = parseInt(b.getAttribute('data-price'));
            const titleA = a.querySelector('.product-card__title').textContent.trim();
            const titleB = b.querySelector('.product-card__title').textContent.trim();

            if (sortValue === 'price-asc') return priceA - priceB;
            if (sortValue === 'price-desc') return priceB - priceA;
            if (sortValue === 'name') return titleA.localeCompare(titleB);
            return 0;
        });

        // 6. Отображение
        productCards.forEach(card => card.style.display = 'none');
        visibleCards.forEach(card => {
            card.style.display = 'flex'; // Карточки у нас flex
            productsGrid.appendChild(card);
        });
    }

    // --- Обработчики событий ---
    
    // При любом изменении в форме (чекбоксы, селекты, инпуты)
    form.addEventListener('change', () => {
        applyFiltersAndSort();
    });

    // Разблокируем чекбокс "Со скидкой" (если он был disabled в HTML)
    if (onSaleCheckbox) {
        onSaleCheckbox.disabled = false;
    }

    // Сортировка
    sortSelect.addEventListener('change', applyFiltersAndSort);

    // Кнопка "Подобрать"
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        applyFiltersAndSort();
    });

    // Кнопка "Сбросить всё"
    resetBtn.addEventListener('click', () => {
        // Сброс происходит автоматически из-за type="reset", но нам нужно подождать тик
        setTimeout(() => applyFiltersAndSort(), 10);
    });

    // Первичный запуск (чтобы товары выстроились по порядку)
    applyFiltersAndSort();
});