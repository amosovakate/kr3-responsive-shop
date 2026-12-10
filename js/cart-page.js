document.addEventListener('DOMContentLoaded', () => {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSummary = document.getElementById('cart-summary');
    const totalPriceEl = document.getElementById('total-price');
    const cartCountSpan = document.getElementById('cart-count');
    const emptyState = document.getElementById('empty-cart-state');
    const continueShoppingBtn = document.getElementById('continue-shopping');
    const cartItemsCountEl = document.getElementById('cart-items-count');
    
    const deliveryMethodSelect = document.getElementById('delivery-method');
    const expressCheckbox = document.getElementById('express-delivery');
    const deliveryCostInfo = document.getElementById('delivery-cost-info');

    // Элементы промокода
    const promoInput = document.getElementById('promo-input');
    const promoButton = document.getElementById('apply-promo');
    const cancelPromoBtn = document.getElementById('cancel-promo'); // Новая кнопка
    
    let cart = JSON.parse(localStorage.getItem('shoply-cart')) || [];
    let discountPercent = 0;

    // Функция для обновления вида кнопок и поля ввода
    function updatePromoUI(isApplied) {
        if (isApplied) {
            promoInput.disabled = true;
            promoInput.style.borderColor = 'var(--color-success)';
            promoButton.style.display = 'none'; // Скрываем "Применить"
            cancelPromoBtn.style.display = 'inline-block'; // Показываем "Отменить"
            cancelPromoBtn.textContent = 'Отменить'; // Сбрасываем текст, если было "Применен ✓"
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

    // Загружаем скидку, если она была применена ранее
    if (localStorage.getItem('shoply-discount')) {
        discountPercent = parseInt(localStorage.getItem('shoply-discount'));
        if (promoInput) {
            promoInput.value = 'SHOPLY10';
            updatePromoUI(true);
        }
    }

    function calculateDelivery() {
        let deliveryCost = parseInt(deliveryMethodSelect.value) || 0;
        if (expressCheckbox.checked) {
            deliveryCost += parseInt(expressCheckbox.value) || 0;
        }
        return deliveryCost;
    }

    function renderCart() {
        if (cartCountSpan) cartCountSpan.textContent = cart.length;

        if (cart.length === 0) {
            emptyState.style.display = 'block';
            cartSummary.style.display = 'none';
            continueShoppingBtn.style.display = 'none';
            cartItemsContainer.innerHTML = ''; 
            return;
        }

        emptyState.style.display = 'none';
        cartSummary.style.display = 'block';
        continueShoppingBtn.style.display = 'block';
        
        cartItemsContainer.innerHTML = '';
        let itemsTotal = 0;

        cart.forEach((item, index) => {
            itemsTotal += item.price;
            const row = document.createElement('div');
            row.className = 'product-row';
            row.style.gridTemplateColumns = '120px 1fr auto'; 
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
        if (cartItemsCountEl) cartItemsCountEl.textContent = cart.length;
    }

    function updateTotalPrice(itemsTotal) {
        const deliveryCost = calculateDelivery();
        const discountAmount = Math.round(itemsTotal * (discountPercent / 100));
        const finalTotal = itemsTotal - discountAmount + deliveryCost;
        
        totalPriceEl.textContent = finalTotal;
        
        let infoText = "";
        if (deliveryCost > 0) {
            infoText += `(включая доставку ${deliveryCost} руб.)`;
        } else {
            infoText += `(доставка бесплатно)`;
        }

        if (discountAmount > 0) {
            infoText += ` (скидка ${discountAmount} руб.)`;
        }

        deliveryCostInfo.textContent = infoText;
    }

    // Слушатели для калькулятора
    if (deliveryMethodSelect && expressCheckbox) {
        const handleDeliveryChange = () => {
            let itemsTotal = cart.reduce((sum, item) => sum + item.price, 0);
            updateTotalPrice(itemsTotal);
        };

        deliveryMethodSelect.addEventListener('change', handleDeliveryChange);
        expressCheckbox.addEventListener('change', handleDeliveryChange);
    }

    // --- ЛОГИКА ПРОМОКОДА ---
    
    // Применение
    if (promoButton && promoInput) {
        promoButton.addEventListener('click', () => {
            const code = promoInput.value.trim().toUpperCase();
            
            if (code === 'SHOPLY10') {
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

    // Отмена
    if (cancelPromoBtn) {
        cancelPromoBtn.addEventListener('click', () => {
            discountPercent = 0;
            localStorage.removeItem('shoply-discount'); // Удаляем из памяти
            
            showNotification('Промокод отменен');
            
            let itemsTotal = cart.reduce((sum, item) => sum + item.price, 0);
            updateTotalPrice(itemsTotal);
            
            updatePromoUI(false);
        });
    }

    window.removeFromCart = function(index) {
        cart.splice(index, 1);
        localStorage.setItem('shoply-cart', JSON.stringify(cart));
        renderCart();
    };

    renderCart();
});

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