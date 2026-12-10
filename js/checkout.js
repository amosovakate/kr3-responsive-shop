document.addEventListener('DOMContentLoaded', () => {
    const checkoutItemsContainer = document.getElementById('checkout-items');
    const totalEl = document.getElementById('checkout-total');
    const deliveryCostEl = document.getElementById('checkout-delivery-cost');
    const form = document.getElementById('checkout-form');

    let cart = JSON.parse(localStorage.getItem('shoply-cart')) || [];
    // Получаем скидку из памяти
    let discountPercent = parseInt(localStorage.getItem('shoply-discount')) || 0;
    let deliveryCost = 0; 

    if (cart.length === 0) {
        checkoutItemsContainer.innerHTML = '<p style="color: var(--color-muted);">Ваша корзина пуста. <a href="index.html">Вернуться к покупкам</a></p>';
        totalEl.textContent = '0';
    } else {
        cart.forEach(item => {
            const itemRow = document.createElement('div');
            itemRow.style.display = 'flex';
            itemRow.style.justifyContent = 'space-between';
            itemRow.style.alignItems = 'center';
            itemRow.style.fontSize = '14px';
            itemRow.style.marginBottom = '10px';
            
            itemRow.innerHTML = `
                <div style="display: flex; align-items: center; gap: 10px;">
                    <div style="width: 40px; height: 40px; background: #eee; border-radius: 4px; display: flex; align-items: center; justify-content: center; overflow: hidden;">
                        <img src="images/${item.img}" style="max-width: 100%; max-height: 100%; object-fit: contain;">
                    </div>
                    <span>${item.name} <span style="color:#888;">x1</span></span>
                </div>
                <span>${item.price} руб.</span>
            `;
            checkoutItemsContainer.appendChild(itemRow);
        });

        // Считаем итог
        const itemsTotal = cart.reduce((sum, item) => sum + item.price, 0);
        
        // Считаем скидку
        const discountAmount = Math.round(itemsTotal * (discountPercent / 100));
        const finalTotal = itemsTotal - discountAmount + deliveryCost;
        
        totalEl.textContent = finalTotal;
        
        // Если скидка есть, показываем её в блоке доставки
        if (discountAmount > 0) {
            deliveryCostEl.innerHTML = `Самовывоз (0 руб.)<br><span style="color: var(--color-success); font-size: 12px;">Скидка по промокоду: -${discountAmount} руб.</span>`;
        } else {
            deliveryCostEl.textContent = 'Самовывоз (0 руб.)';
        }
    }

    // Валидация формы и оформление
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
        document.querySelectorAll('.order-form__input').forEach(el => el.style.borderColor = 'var(--color-border)');

        let isValid = true;

        const name = document.getElementById('name');
        if (name.value.trim().length < 2) {
            document.getElementById('error-name').textContent = 'Введите имя (минимум 2 буквы)';
            name.style.borderColor = '#b00020';
            isValid = false;
        }

        const phone = document.getElementById('phone');
        if (phone.value.trim().length < 10) {
            document.getElementById('error-phone').textContent = 'Введите корректный телефон';
            phone.style.borderColor = '#b00020';
            isValid = false;
        }

        const email = document.getElementById('email');
        if (!email.value.includes('@')) {
            document.getElementById('error-email').textContent = 'Введите корректный e-mail';
            email.style.borderColor = '#b00020';
            isValid = false;
        }

        const address = document.getElementById('address');
        if (address.value.trim().length < 5) {
            document.getElementById('error-address').textContent = 'Введите полный адрес';
            address.style.borderColor = '#b00020';
            isValid = false;
        }

        const agree = document.getElementById('agree');
        if (!agree.checked) {
            document.getElementById('error-agree').textContent = 'Необходимо согласие';
            isValid = false;
        }

        if (isValid) {
            // Очищаем корзину и скидку
            localStorage.removeItem('shoply-cart');
            localStorage.removeItem('shoply-discount'); // <--- ВАЖНО: очищаем скидку после заказа
            
            showOrderSuccess();
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 3000);
        }
    });
});

// Функция для красивого уведомления (оставляем без изменений)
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
}

const style = document.createElement('style');
style.textContent = `
    @keyframes progress {
        from { width: 0%; }
        to { width: 100%; }
    }
`;
document.head.appendChild(style);