document.addEventListener('DOMContentLoaded', () => {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSummary = document.getElementById('cart-summary');
    const totalPriceEl = document.getElementById('total-price');
    const cartCountSpan = document.getElementById('cart-count');
    const emptyState = document.getElementById('empty-cart-state');
    const continueShoppingBtn = document.getElementById('continue-shopping');
    
    // Калькулятор доставки
    const deliveryMethodSelect = document.getElementById('delivery-method');
    const expressCheckbox = document.getElementById('express-delivery');
    const deliveryCostInfo = document.getElementById('delivery-cost-info');

    // Промокод
    const promoInput = document.getElementById('promo-input');
    const promoButton = document.getElementById('apply-promo');
    const cancelPromoBtn = document.getElementById('cancel-promo');
    
    // Модальное окно оформления заказа
    const openCheckoutBtn = document.getElementById('open-checkout-btn');
    const checkoutDialog = document.getElementById('checkout-dialog');
    const closeCheckoutDialog = document.getElementById('close-checkout-dialog');
    const inlineForm = document.getElementById('inline-checkout-form');
    
    let cart = JSON.parse(localStorage.getItem('shoply-cart')) || [];
    let discountPercent = 0;

    // --- 1. ЛОГИКА ПРОМОКОДА ---
    function updatePromoUI(isApplied) {
        if (isApplied) {
            promoInput.disabled = true;
            promoInput.style.borderColor = 'var(--color-success)';
            promoButton.style.display = 'none';
            cancelPromoBtn.style.display = 'inline-block';
            cancelPromoBtn.textContent = 'Отменить';
        } else {
            promoInput.disabled = false;
            promoInput.value = '';
            promoInput.style.borderColor = 'var(--color-border)';
            promoButton.style.display = 'inline-block';
            promoButton.textContent = 'Применить';
            promoButton.disabled = false;
            cancelPromoBtn.style.display = 'none';
        }
    }

    if (localStorage.getItem('shoply-discount')) {
        discountPercent = parseInt(localStorage.getItem('shoply-discount'));
        if (promoInput) {
            promoInput.value = 'SHOPLY10';
            updatePromoUI(true);
        }
    }

    // --- 2. КАЛЬКУЛЯТОР ДОСТАВКИ ---
    function calculateDelivery() {
        let deliveryCost = parseInt(deliveryMethodSelect.value) || 0;
        if (expressCheckbox.checked) {
            deliveryCost += parseInt(expressCheckbox.value) || 0;
        }
        return deliveryCost;
    }

    // --- 3. ОТРИСОВКА КОРЗИНЫ ---
    function renderCart() {
        if (cartCountSpan) cartCountSpan.textContent = cart.length;

        // Получаем секцию с промокодом и бонусами
        const promoBonusSection = document.getElementById('promo-bonus-section');

        if (cart.length === 0) {
            emptyState.style.display = 'block';
            cartSummary.style.display = 'none';
            continueShoppingBtn.style.display = 'none';
            cartItemsContainer.innerHTML = ''; 
            
            // Скрываем секцию с промокодом и бонусами
            if (promoBonusSection) promoBonusSection.style.display = 'none';
            
            return;
        }

        // Показываем секцию обратно, если товары появились
        if (promoBonusSection) promoBonusSection.style.display = 'block';

        emptyState.style.display = 'none';
        cartSummary.style.display = 'block';
        continueShoppingBtn.style.display = 'block';
        
        cartItemsContainer.innerHTML = '';
        let itemsTotal = 0;

        cart.forEach((item, index) => {
            itemsTotal += item.price;
            const row = document.createElement('div');
            row.className = 'product-row';
            row.style.padding = '15px';

            row.innerHTML = `
                <div class="product-row__image-wrapper" style="background: #f4f4f4; border-radius: 8px; display: flex; align-items: center; justify-content: center; width: 100px; height: 80px; flex-shrink: 0; overflow: hidden;">
                    <img src="images/${item.img}" alt="${item.name}" style="max-height: 100%; max-width: 100%; object-fit: contain;">
                </div>
                <div class="product-row__content" style="display: flex; flex-direction: column; justify-content: center;">
                    <h3 class="product-row__title" style="font-size: 18px; margin: 0 0 5px 0;">${item.name}</h3>
                    <p class="product-row__desc" style="margin: 0; font-size: 13px; color: var(--color-muted);">Количество: 1 шт.</p>
                </div>
                <div style="display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 10px;">
                    <p class="product-row__price" style="font-size: 18px; font-weight: bold; margin: 0;">${item.price} руб.</p>
                    <button class="button button--secondary" onclick="removeFromCart(${index})" style="padding: 6px 12px; font-size: 12px;">Удалить</button>
                </div>
            `;
            cartItemsContainer.appendChild(row);
        });

        updateTotalPrice(itemsTotal);
    }

    // --- 4. ПЕРЕСЧЕТ ИТОГОВОЙ СУММЫ ---
    function updateTotalPrice(itemsTotal) {
        const deliveryCost = calculateDelivery();
        const discountAmount = Math.round(itemsTotal * (discountPercent / 100));
        const finalTotal = itemsTotal - discountAmount + deliveryCost;
        
        totalPriceEl.textContent = finalTotal;
        
        // Более компактный текст
        let infoText = "";
        
        if (deliveryCost > 0) {
            infoText += `Доставка: ${deliveryCost} ₽. `;
        } else {
            infoText += `Доставка: 0 ₽. `;
        }

        if (discountAmount > 0) {
            infoText += `Скидка: -${discountAmount} ₽.`;
        }

        deliveryCostInfo.textContent = infoText;
    }

    // --- 5. СЛУШАТЕЛИ СОБЫТИЙ ---
    
    // Калькулятор доставки и блокировка срочной доставки
    if (deliveryMethodSelect && expressCheckbox) {
        
        // Функция проверки и блокировки
        function toggleExpressDelivery() {
            if (deliveryMethodSelect.value === "0") { // Самовывоз
                expressCheckbox.checked = false;
                expressCheckbox.disabled = true;
                expressCheckbox.parentElement.style.opacity = "0.5";
                expressCheckbox.parentElement.style.cursor = "not-allowed";
            } else {
                expressCheckbox.disabled = false;
                expressCheckbox.parentElement.style.opacity = "1";
                expressCheckbox.parentElement.style.cursor = "pointer";
            }
        }

        // Вызываем при загрузке страницы
        toggleExpressDelivery();

        const handleDeliveryChange = () => {
            toggleExpressDelivery(); // Проверяем при смене доставки
            let itemsTotal = cart.reduce((sum, item) => sum + item.price, 0);
            updateTotalPrice(itemsTotal);
        };
        
        deliveryMethodSelect.addEventListener('change', handleDeliveryChange);
        expressCheckbox.addEventListener('change', handleDeliveryChange);
    }

    // Промокод: Применение
    if (promoButton && promoInput) {
        promoButton.addEventListener('click', () => {
            const code = promoInput.value.trim().toUpperCase();
            if (code === 'FLEUR10') {
                discountPercent = 10;
                localStorage.setItem('shoply-discount', discountPercent);
                showNotification('Промокод применен! Скидка 10%');
                
                let itemsTotal = cart.reduce((sum, item) => sum + item.price, 0);
                updateTotalPrice(itemsTotal);
                updatePromoUI(true);
            } else if (code) {
                showNotification('Такого промокода не существует. Попробуйте SHOPLY10', true);
                promoInput.style.borderColor = 'var(--color-danger)';
            }
        });
    }

    // Промокод: Отмена
    if (cancelPromoBtn) {
        cancelPromoBtn.addEventListener('click', () => {
            discountPercent = 0;
            localStorage.removeItem('shoply-discount');
            showNotification('Промокод отменен');
            
            let itemsTotal = cart.reduce((sum, item) => sum + item.price, 0);
            updateTotalPrice(itemsTotal);
            updatePromoUI(false);
        });
    }

    // Удаление товара из корзины
    window.removeFromCart = function(index) {
        cart.splice(index, 1);
        localStorage.setItem('shoply-cart', JSON.stringify(cart));
        renderCart();
    };

    // --- 6. МОДАЛЬНОЕ ОКНО ОФОРМЛЕНИЯ ---
    if (openCheckoutBtn && checkoutDialog) {
        openCheckoutBtn.addEventListener('click', () => {
            checkoutDialog.showModal();
        });
    }
    
    if (closeCheckoutDialog && checkoutDialog) {
        closeCheckoutDialog.addEventListener('click', () => {
            checkoutDialog.close();
        });
    }

    // Отправка формы
    if (inlineForm) {
        inlineForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Очистка ошибок
            document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
            document.querySelectorAll('.order-form__input').forEach(el => el.style.borderColor = 'var(--color-border)');
            
            let isValid = true;
            const name = document.getElementById('name');
            const phone = document.getElementById('phone');
            const email = document.getElementById('email');
            const address = document.getElementById('address');
            const agree = document.getElementById('agree');

            if (name.value.trim().length < 2) { document.getElementById('error-name').textContent = 'Введите имя'; isValid = false; }
            if (phone.value.trim().length < 10) { document.getElementById('error-phone').textContent = 'Введите телефон'; isValid = false; }
            if (!email.value.includes('@')) { document.getElementById('error-email').textContent = 'Введите email'; isValid = false; }
            if (address.value.trim().length < 5) { document.getElementById('error-address').textContent = 'Введите адрес'; isValid = false; }
            if (!agree.checked) { document.getElementById('error-agree').textContent = 'Нужно согласие'; isValid = false; }

            if (isValid) {
                // Собираем данные из формы
                const orderData = {
                    name: document.getElementById('name').value,
                    phone: document.getElementById('phone').value,
                    email: document.getElementById('email').value,
                    address: document.getElementById('address').value,
                    comment: document.getElementById('comment').value, 
                    total: totalPriceEl.textContent // Берем итоговую сумму из корзины
                };

                // Отправляем на Go-сервер
                fetch('/api/order', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(orderData)
                })
                .then(response => {
                    if (response.ok) {
                        // Очищаем корзину и скидку
                        localStorage.removeItem('shoply-cart');
                        localStorage.removeItem('shoply-discount');
                        
                        checkoutDialog.close();
                        showOrderSuccess();
                    } else {
                        alert('Ошибка при отправке заказа на сервер');
                    }
                })
                .catch(error => {
                    console.error('Ошибка:', error);
                    alert('Сервер Go не запущен или произошла ошибка');
                });
            }
        });
    }

    // Запуск отрисовки
    renderCart();
});

// --- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ---

// Уведомление (Toast)
function showNotification(message, isError = false) {
    const notification = document.createElement('div');
    notification.textContent = message;
    
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.right = '20px';
    notification.style.backgroundColor = isError ? 'var(--color-danger)' : 'var(--color-success)';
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

    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateY(0)';
    }, 10);

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(20px)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Окно успешного оформления заказа
function showOrderSuccess() {
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.backgroundColor = 'rgba(0,0,0,0.5)';
    overlay.style.zIndex = '9998';
    overlay.style.display = 'flex';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';
    overlay.style.backdropFilter = 'blur(3px)'; 
    
    const modal = document.createElement('div');
    modal.style.backgroundColor = '#ffffff';
    modal.style.padding = '40px';
    modal.style.borderRadius = '16px';
    modal.style.textAlign = 'center';
    modal.style.maxWidth = '400px';
    modal.style.boxShadow = '0 10px 30px rgba(0,0,0,0.2)';
    modal.style.transform = 'scale(0.8)';
    modal.style.opacity = '0';
    modal.style.transition = 'all 0.3s ease';
    
    modal.innerHTML = `
        <div style="font-size: 60px; margin-bottom: 20px;">🎉</div>
        <h2 style="margin-top: 0; color: #222; font-size: 24px;">Заказ оформлен!</h2>
        <p style="color: #666; font-size: 16px; line-height: 1.5; margin-bottom: 25px;">
            Спасибо за покупку. Мы свяжемся с вами в ближайшее время для подтверждения деталей.
        </p>
        <div style="width: 100%; height: 4px; background: #eee; border-radius: 2px; overflow: hidden;">
            <div style="width: 0%; height: 100%; background: #168a2f; animation: progress 3s linear forwards;"></div>
        </div>
        <p style="font-size: 12px; color: #999; margin-top: 15px;">Перенаправление на главную...</p>
    `;
    
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    
    setTimeout(() => {
        modal.style.transform = 'scale(1)';
        modal.style.opacity = '1';
    }, 10);

    // Перенаправление через 3 секунды
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 3000);
}
// ===============================
// МАСКА ДЛЯ ВВОДА ТЕЛЕФОНА
// ===============================
document.addEventListener('DOMContentLoaded', function() {
    const phoneInput = document.getElementById('phone');
    
    if (phoneInput) {
        // Устанавливаем начальное значение +7 (если пусто)
        if (!phoneInput.value) {
            phoneInput.value = '+7 (';
        }

        // Обработчик ввода
        phoneInput.addEventListener('input', function(e) {
            let value = this.value.replace(/\D/g, ''); // Удаляем все НЕ цифры
            
            // Если пользователь пытается удалить всё, оставляем +7 (
            if (value.length === 0) {
                this.value = '';
                return;
            }

            // Если первая цифра не 7, принудительно ставим 7 (или убираем лишние 8)
            if (value[0] === '8') {
                value = '7' + value.substring(1);
            }
            if (value[0] !== '7') {
                value = '7' + value;
            }

            // Форматируем строку
            let formattedValue = '+7 ';
            
            if (value.length > 1) {
                formattedValue += '(' + value.substring(1, 4);
            }
            if (value.length >= 4) {
                formattedValue += ') ' + value.substring(4, 7);
            }
            if (value.length >= 7) {
                formattedValue += '-' + value.substring(7, 9);
            }
            if (value.length >= 9) {
                formattedValue += '-' + value.substring(9, 11);
            }

            // Записываем отформатированное значение обратно в поле
            this.value = formattedValue;
        });

        // Обработчик удаления (Backspace), чтобы не удалялось +7 ( 
        phoneInput.addEventListener('keydown', function(e) {
            if (e.key === 'Backspace' && this.value === '+7 (') {
                e.preventDefault(); // Не даем удалить префикс
            }
        });

        // Ограничиваем ввод только цифрами (защита от букв)
        phoneInput.addEventListener('keypress', function(e) {
            if (!/[0-9]/.test(e.key)) {
                e.preventDefault();
            }
        });
    }
});
// Добавляем CSS-анимацию для полоски прогресса
const style = document.createElement('style');
style.textContent = `
    @keyframes progress {
        from { width: 0%; }
        to { width: 100%; }
    }
`;
document.head.appendChild(style);