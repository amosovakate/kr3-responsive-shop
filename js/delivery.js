document.addEventListener('DOMContentLoaded', () => {
    const deliveryType = document.getElementById('delivery-type');
    const deliveryUrgent = document.getElementById('delivery-urgent');
    const deliveryPriceEl = document.getElementById('delivery-price');

    if (!deliveryType || !deliveryUrgent || !deliveryPriceEl) return;

    const prices = {
        pickup: 0,
        courier: 300,
        post: 200
    };

    function calculateDelivery() {
        let total = prices[deliveryType.value] || 0;
        
        if (deliveryUrgent.checked) {
            total += 500;
        }

        deliveryPriceEl.textContent = total;
    }

    // Слушаем изменения
    deliveryType.addEventListener('change', calculateDelivery);
    deliveryUrgent.addEventListener('change', calculateDelivery);
    
    // Считаем при загрузке
    calculateDelivery();
});