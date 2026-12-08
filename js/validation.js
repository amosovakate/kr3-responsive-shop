document.addEventListener('DOMContentLoaded', () => {
    // Находим ВСЕ формы с классом order-form на странице
    const forms = document.querySelectorAll('.order-form');
    
    if (forms.length === 0) return;

    forms.forEach(form => {
        // Находим все поля ввода и селекты внутри формы
        const inputs = form.querySelectorAll('.order-form__input, .order-form__select');

        // Создаем контейнеры для ошибок динамически (чтобы не менять HTML)
        inputs.forEach(input => {
            // Проверяем, есть ли уже span для ошибки, если нет - создаем
            if (!input.nextElementSibling || !input.nextElementSibling.classList.contains('error-message')) {
                const errorSpan = document.createElement('span');
                errorSpan.className = 'error-message';
                errorSpan.id = 'error-' + input.id;
                errorSpan.style.color = '#b00020';
                errorSpan.style.fontSize = '13px';
                errorSpan.style.display = 'block';
                errorSpan.style.marginTop = '4px';
                errorSpan.style.minHeight = '18px';
                input.insertAdjacentElement('afterend', errorSpan);
            }
        });

        // Функция для показа ошибки
        function showError(input, message) {
            const errorSpan = document.getElementById('error-' + input.id);
            if (errorSpan) errorSpan.textContent = message;
            input.classList.add('error');
        }

        // Функция для очистки ошибки
        function clearError(input) {
            const errorSpan = document.getElementById('error-' + input.id);
            if (errorSpan) errorSpan.textContent = '';
            input.classList.remove('error');
        }

        // Валидация конкретного поля
        function validateField(input) {
            if (input.value.trim() === '') {
                showError(input, 'Это поле обязательно для заполнения');
                return false;
            }
            
            if (input.type === 'email') {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(input.value)) {
                    showError(input, 'Введите корректный E-mail (например: test@mail.ru)');
                    return false;
                }
            }

            if (input.type === 'tel') {
                const phoneRegex = /^\+7\s?\(\d{3}\)\s?\d{3}-\d{2}-\d{2}$/;
                if (!phoneRegex.test(input.value)) {
                    showError(input, 'Формат: +7 (900) 000-00-00');
                    return false;
                }
            }

            clearError(input);
            return true;
        }

        // Проверяем при вводе (убираем ошибку, как только начали исправлять)
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                if (input.value.trim() !== '') {
                    clearError(input);
                }
            });
        });

        // Проверяем при отправке формы
        form.addEventListener('submit', (e) => {
            e.preventDefault(); // Отменяем стандартную отправку

            let isFormValid = true;

            inputs.forEach(input => {
                if (!validateField(input)) {
                    isFormValid = false;
                }
            });

            // Проверяем чекбокс
            const checkbox = form.querySelector('.order-form__checkbox');
            const errorAgreement = form.querySelector('#error-agreement');
            
            if (checkbox && !checkbox.checked) {
                if (errorAgreement) {
                    errorAgreement.textContent = 'Необходимо согласие на обработку данных';
                }
                isFormValid = false;
            } else if (errorAgreement) {
                errorAgreement.textContent = ''; // Очищаем ошибку, если галочка стоит
            }

            if (isFormValid) {
                // ... (код успешной отправки, который мы писали ранее)
                // Ищем сообщение об успехе на странице
                const successMessage = document.getElementById('success-message');
                
                if (successMessage) {
                    successMessage.hidden = false; // Показываем его
                } else {
                    // Если это модальное окно (на главной), просто выводим alert
                    alert('Форма успешно отправлена!');
                }

                form.reset(); // Очищаем форму
                
                // Если это модальное окно, закрываем его
                const dialog = form.closest('dialog');
                if (dialog) {
                    dialog.close();
                }
            }
        });
    });
});