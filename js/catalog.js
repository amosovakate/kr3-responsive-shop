document.addEventListener('DOMContentLoaded', () => {
    const productCards = document.querySelectorAll('.product-card');
    const categoryCheckboxes = document.querySelectorAll('input[name="category"]');
    const priceFromInput = document.getElementById('price-from');
    const priceToInput = document.getElementById('price-to');
    const filterForm = document.querySelector('.filters-form');

    // Функция фильтрации
    function filterProducts() {
        // Получаем выбранные категории
        const selectedCategories = Array.from(categoryCheckboxes)
            .filter(checkbox => checkbox.checked)
            .map(checkbox => checkbox.value);

        const priceFrom = parseInt(priceFromInput.value) || 0;
        const priceTo = parseInt(priceToInput.value) || Infinity;

        productCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            const cardPrice = parseInt(card.getAttribute('data-price'));

            // Проверка по категории (если ничего не выбрано, показываем все)
            const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(cardCategory) || selectedCategories.includes('all');
            
            // Проверка по цене
            const priceMatch = cardPrice >= priceFrom && cardPrice <= priceTo;

            // Показываем или скрываем карточку
            if (categoryMatch && priceMatch) {
                card.style.display = 'flex'; // Возвращаем стандартное отображение
            } else {
                card.style.display = 'none';
            }
        });
    }

    // Слушаем изменения в чекбоксах
    categoryCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', filterProducts);
    });

    // Слушаем изменения в полях цены (при вводе)
    if (priceFromInput) priceFromInput.addEventListener('input', filterProducts);
    if (priceToInput) priceToInput.addEventListener('input', filterProducts);

    // Отменяем перезагрузку страницы при нажатии на кнопку "Применить"
    if (filterForm) {
        filterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            filterProducts();
        });
    }
});