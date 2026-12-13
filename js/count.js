    // Ждём полной загрузки HTML, чтобы скрипт нашёл все элементы
    document.addEventListener('DOMContentLoaded', function() {
        const commentField = document.getElementById('comment');
        const counter = document.getElementById('comment-counter');
        
        if (commentField && counter) {
            const maxLength = commentField.getAttribute('maxlength') || 300;

            // Функция обновления счётчика
            function updateCounter() {
                const currentLength = commentField.value.length;
                counter.textContent = `${currentLength} / ${maxLength}`;
            }

            // Запускаем один раз при загрузке (если поле уже заполнено)
            updateCounter();

            // Слушаем ввод текста
            commentField.addEventListener('input', updateCounter);
        }
    });