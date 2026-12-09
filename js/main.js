document.addEventListener("DOMContentLoaded", () => {
    // Находим все кнопки "Заказать" на главной странице
    const orderButtons = document.querySelectorAll('.product-card__button');

    if (orderButtons.length > 0) {
        orderButtons.forEach((button) => {
            button.addEventListener('click', (e) => {
                // Находим карточку товара
                const card = e.target.closest('.product-card');
                
                if (card) {
                    // Берем данные из карточки
                    const name = card.querySelector('.product-card__title').textContent;
                    const priceText = card.querySelector('.product-card__price').textContent;
                    const price = parseInt(priceText.replace(/[^\d]/g, '')); // Оставляем только цифры
                    const imgSrc = card.querySelector('.product-card__image').getAttribute('src');
                    const img = imgSrc.split('/').pop(); // Получаем только имя файла

                    // Получаем текущую корзину из памяти браузера
                    let cart = JSON.parse(localStorage.getItem('shoply-cart')) || [];
                    
                    // Добавляем товар
                    cart.push({ name, price, img });
                    
                    // Сохраняем обратно
                    localStorage.setItem('shoply-cart', JSON.stringify(cart));

                    // Обновляем счетчик в меню
                    const cartCountSpan = document.getElementById('cart-count');
                    if (cartCountSpan) cartCountSpan.textContent = cart.length;

                    // Показываем красивое уведомление
                    showNotification(`Товар "${name}" добавлен в корзину!`);
                }
            });
        });
    }
});

// Функция для показа всплывающего уведомления
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    
    // Стилизуем его
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.right = '20px';
    notification.style.backgroundColor = '#168a2f'; // Зеленый цвет успеха
    notification.style.color = '#ffffff';
    notification.style.padding = '15px 25px';
    notification.style.borderRadius = '8px';
    notification.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    notification.style.zIndex = '9999';
    notification.style.fontFamily = 'Arial, sans-serif';
    notification.style.fontSize = '16px';
    notification.style.opacity = '0';
    notification.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    notification.style.transform = 'translateY(20px)';

    document.body.appendChild(notification);

    // Анимация появления
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateY(0)';
    }, 10);

    // Удаляем через 3 секунды
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(20px)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}