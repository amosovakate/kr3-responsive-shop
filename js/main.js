document.addEventListener("DOMContentLoaded", () => {
    const orderDialog = document.getElementById('order-dialog');
    const orderButtons = document.querySelectorAll('.product-card__button');
    const closeDialogButton = document.getElementById('close-order-dialog');
    const selectedProductInput = document.getElementById('selected-product');
    const orderForm = document.getElementById('order-form');
    const successMessage = document.getElementById('success-message');

    // Открытие модалки
    if (orderButtons.length > 0) {
        orderButtons.forEach((button) => {
            button.addEventListener('click', () => {
                if (selectedProductInput && orderDialog) {
                    selectedProductInput.value = button.dataset.product;
                    orderDialog.showModal();
                }
            });
        });
    }

    // Закрытие модалки
    if (closeDialogButton && orderDialog) {
        closeDialogButton.addEventListener('click', () => {
            orderDialog.close();
        });
    }

    // Отправка формы
    if (orderForm) {
        orderForm.addEventListener('submit', (event) => {
            event.preventDefault();
            
            const formElements = Array.from(orderForm.elements);
            formElements.forEach((element) => {
                if (element.willValidate) {
                    element.removeAttribute('aria-invalid');
                }
            });

            if (!orderForm.checkValidity()) {
                formElements.forEach((element) => {
                    if (element.willValidate && !element.checkValidity()) {
                        element.setAttribute('aria-invalid', 'true');
                    }
                });
                orderForm.reportValidity();
                return;
            }
            
            if (successMessage) {
                successMessage.hidden = false;
            }
            
            orderForm.reset();
            
            if (orderDialog) {
                orderDialog.close();
            }
        });
    }
});