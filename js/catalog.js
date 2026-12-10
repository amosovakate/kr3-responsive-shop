document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('filters-form');
    const categoryCheckboxes = document.querySelectorAll('input[name="category"]');
    const priceFrom = document.getElementById('price-from');
    const priceTo = document.getElementById('price-to');
    const sortSelect = document.getElementById('sort-select');
    const resetBtn = document.getElementById('reset-filters');
    
    // Новые элементы фильтров
    const inStockCheckbox = document.getElementById('in-stock');
    const onSaleCheckbox = document.getElementById('on-sale');
    
    const productsGrid = document.querySelector('.products-grid');
    const productCards = Array.from(document.querySelectorAll('.product-card'));

    function applyFiltersAndSort() {
        // 1. Категории
        const selectedCategories = Array.from(categoryCheckboxes)
            .filter(cb => cb.checked && cb.value !== 'all')
            .map(cb => cb.value);
        const isAllChecked = document.getElementById('cat-all').checked;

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

            // Категория
            if (!isAllChecked && selectedCategories.length > 0 && !selectedCategories.includes(cardCategory)) return false;
            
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
            card.style.display = 'flex'; // У вас карточки flex
            productsGrid.appendChild(card);
        });
    }

    // Обработчики событий
    form.addEventListener('change', (e) => {
        if (e.target.id === 'cat-all') {
            categoryCheckboxes.forEach(cb => { if (cb.id !== 'cat-all') cb.checked = false; });
        } else if (e.target.name === 'category' && e.target.id !== 'cat-all') {
            document.getElementById('cat-all').checked = false;
        }
        applyFiltersAndSort();
    });

    // Включаем чекбокс "Со скидкой"
    if (onSaleCheckbox) {
        onSaleCheckbox.disabled = false; // Разблокируем его
    }

    sortSelect.addEventListener('change', applyFiltersAndSort);

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        applyFiltersAndSort();
    });

    resetBtn.addEventListener('click', () => {
        setTimeout(() => applyFiltersAndSort(), 10);
    });

    applyFiltersAndSort();
});