document.addEventListener('DOMContentLoaded', () => {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSummary = document.getElementById('cart-summary');
    const totalPriceEl = document.getElementById('total-price');
    const cartCountSpan = document.getElementById('cart-count');
    const emptyState = document.getElementById('empty-cart-state');
    const continueShoppingBtn = document.getElementById('continue-shopping');
    const cartItemsCountEl = document.getElementById('cart-items-count');
    
    // Элементы калькулятора доставки
    const deliveryMethodSelect = document.getElementById('delivery-method');
    const expressCheckbox = document.getElementById('express-delivery');
    const deliveryCostInfo = document.getElementById('delivery-cost-info');

    let cart = JSON.parse(localStorage.getItem('shoply-cart')) || [];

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

            // ВОТ ЗДЕСЬ МЫ ВСТАВЛЯЕМ КАРТИНКУ (item.img)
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

    // Функция пересчета итоговой суммы
    function updateTotalPrice(itemsTotal) {
        const deliveryCost = calculateDelivery();
        const finalTotal = itemsTotal + deliveryCost;
        
        totalPriceEl.textContent = finalTotal;
        
        if (deliveryCost > 0) {
            deliveryCostInfo.textContent = `(включая доставку ${deliveryCost} руб.)`;
        } else {
            deliveryCostInfo.textContent = `(доставка бесплатно)`;
        }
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

    window.removeFromCart = function(index) {
        cart.splice(index, 1);
        localStorage.setItem('shoply-cart', JSON.stringify(cart));
        renderCart();
    };

    renderCart();
});

// Логика для промокода (визуальная)
const promoButton = document.querySelector('section.section button.button--primary[type="button"]');
const promoInput = document.querySelector('section.section input[type="text"]');

if (promoButton && promoInput) {
    promoButton.addEventListener('click', () => {
        const code = promoInput.value.trim().toUpperCase();
        if (code === 'SHOPLY10') {
            alert('Промокод на скидку 10% применен! (Но мы пока не умеем вычитать, это же учебный проект)');
            promoInput.style.borderColor = '#168a2f';
        } else if (code) {
            alert('Такого промокода не существует. Попробуйте SHOPLY10');
            promoInput.style.borderColor = '#b00020';
        }
    });
}