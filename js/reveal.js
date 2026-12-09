document.addEventListener('DOMContentLoaded', () => {
    // Ищем все основные блоки, карточки и формы
    const revealElements = document.querySelectorAll(
        '.hero, .section, .product-card, .help-banner, .order-form, .delivery-calculator, .product-row, .comparison-section, .wishlist-dialog'
    );

    if (revealElements.length === 0) return;

    // Настраиваем Observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Отключаем слежку после появления
            }
        });
    }, {
        threshold: 0.05 // Срабатывает, когда элемент показывается всего на 5%
    });

    // Добавляем класс .reveal и начинаем следить
    revealElements.forEach(el => {
        // Исключаем из анимации шапку и подвал, чтобы не дергались
        el.classList.add('reveal');
        observer.observe(el);
    });
});