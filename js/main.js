document.addEventListener("DOMContentLoaded", () => {
    // ===============================
    // 1. Логика добавления в корзину
    // ===============================
    const orderButtons = document.querySelectorAll('.product-card__button');

    if (orderButtons.length > 0) {
        orderButtons.forEach((button) => {
            button.addEventListener('click', (e) => {
                const card = e.target.closest('.product-card');
                
                if (card) {
                    const name = card.querySelector('.product-card__title').textContent;
                    // Берем блок с ценой
                    const priceBlock = card.querySelector('.product-card__price');
                    let price = 0;

                    // Если внутри блока есть тег span (зачеркнутая старая цена), берем текст после него
                    // Иначе берем весь текст
                    if (priceBlock.querySelector('span')) {
                        // Берем текст, который идет после <span> (актуальная цена)
                        price = parseInt(priceBlock.lastChild.textContent.replace(/[^\d]/g, ''));
                    } else {
                        // Если скидки нет, берем весь текст
                        price = parseInt(priceBlock.textContent.replace(/[^\d]/g, ''));
                    }
                    const imgSrc = card.querySelector('.product-card__image').getAttribute('src');
                    const img = imgSrc.split('/').pop();

                    let cart = JSON.parse(localStorage.getItem('shoply-cart')) || [];
                    cart.push({ name, price, img });
                    localStorage.setItem('shoply-cart', JSON.stringify(cart));

                    const cartCountSpan = document.getElementById('cart-count');
                    if (cartCountSpan) cartCountSpan.textContent = cart.length;

                    showNotification(`Товар "${name}" добавлен в корзину!`);
                }
            });
        });
    }

    // ===============================
    // 2. Логика виджета чата
    // ===============================
    const chatToggle = document.getElementById('chat-toggle');
    const chatWindow = document.getElementById('chat-window');
    const closeChat = document.getElementById('close-chat');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const chatBody = document.getElementById('chat-body');
    const quickReplies = document.getElementById('quick-replies');

    // Если элементов чата нет на странице, выходим
    if (!chatToggle || !chatWindow) return;

    // Открытие/закрытие чата
    chatToggle.addEventListener('click', () => {
        if (chatWindow.style.display === 'none') {
            chatWindow.style.display = 'flex';
            chatInput.focus();
        } else {
            chatWindow.style.display = 'none';
        }
    });

    closeChat.addEventListener('click', () => {
        chatWindow.style.display = 'none';
    });

    // Отправка сообщения вручную
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const message = chatInput.value.trim();
        if (!message) return;

        addMessage(message, 'user');
        chatInput.value = '';
        
        if (quickReplies) quickReplies.style.display = 'none';

        setTimeout(() => {
            const botReply = getBotReply(message);
            addMessage(botReply, 'bot');
        }, 1000);
    });

    // Обработка быстрых вопросов
    document.querySelectorAll('.quick-reply-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const question = btn.getAttribute('data-question');
            addMessage(question, 'user');
            if (quickReplies) quickReplies.style.display = 'none';

            setTimeout(() => {
                const botReply = getBotReply(question);
                addMessage(botReply, 'bot');
            }, 1000);
        });
    });

    // Функция добавления сообщения
    function addMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-message chat-message--${sender}`;
        msgDiv.innerHTML = `<p>${text}</p>`;
        chatBody.appendChild(msgDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    // База ответов бота
    function getBotReply(message) {
        const lowerMsg = message.toLowerCase();
        
        if (lowerMsg.includes('оформить') || lowerMsg.includes('заказ')) {
            return "Чтобы оформить заказ, добавьте товары в корзину, перейдите в неё и нажмите «Оформить заказ». Затем заполните форму доставки.";
        } 
        if (lowerMsg.includes('доставка') || lowerMsg.includes('стоит')) {
            return "Доставка по Москве — 300 руб. (1-2 дня). Почтой России — 500 руб. (3-7 дней). Также доступен бесплатный самовывоз.";
        } 
        if (lowerMsg.includes('скидка') || lowerMsg.includes('акци')) {
            return "Да! Сейчас действуют скидки на клавиатуру, наушники и системный блок. Ищите товары с красными бейджами в каталоге.";
        } 
        if (lowerMsg.includes('связаться') || lowerMsg.includes('телефон') || lowerMsg.includes('контакт')) {
            return "Наш телефон: +7 (945) 571-39-62. Также можете написать нам в Telegram: shoply.tg.com.";
        }
        
        return "Спасибо за вопрос! Я передал его менеджеру, он скоро свяжется с вами.";
    }
});

// Функция для показа всплывающего уведомления (Toast)
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.right = '20px';
    notification.style.backgroundColor = '#168a2f';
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
// ===============================
// Логика поиска по сайту
// ===============================
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const productsGrid = document.querySelector('.products-grid');
    
    if (!searchInput || !productsGrid) return;

    function filterProducts(query) {
        const cards = productsGrid.querySelectorAll('.product-card');
        const lowerQuery = query.toLowerCase().trim();
        let visibleCount = 0;

        cards.forEach(card => {
            const title = card.querySelector('.product-card__title').textContent.toLowerCase();
            const desc = card.querySelector('.product-card__description') ? card.querySelector('.product-card__description').textContent.toLowerCase() : '';
            
            if (title.includes(lowerQuery) || desc.includes(lowerQuery)) {
                card.style.display = ''; // Показываем
                visibleCount++;
            } else {
                card.style.display = 'none'; // Скрываем
            }
        });

        const oldMsg = document.querySelector('.no-results-message');
        if (oldMsg) oldMsg.remove();

        if (visibleCount === 0) {
            const msg = document.createElement('p');
            msg.className = 'no-results-message';
            msg.textContent = `По запросу "${query}" ничего не найдено.`;
            productsGrid.appendChild(msg);
        }
    }

    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            filterProducts(e.target.value);
        }, 300);
    });

    if (searchBtn) {
        searchBtn.addEventListener('click', () => filterProducts(searchInput.value));
    }

    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            filterProducts(searchInput.value);
        }
    });
});
