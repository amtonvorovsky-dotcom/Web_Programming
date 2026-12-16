// FinBank — базовая инициализация интерфейса (Практическая работа 8)
// Сложная бизнес-логика не требуется; используются штатные компоненты Bootstrap 5.

document.addEventListener('DOMContentLoaded', () => {
    // Обработка демонстрационной формы подписки
    const subscribeForm = document.getElementById('subscribeForm');
    if (subscribeForm) {
        subscribeForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const emailInput = subscribeForm.querySelector('input[type="email"]');
            const button = subscribeForm.querySelector('button[type="submit"]');

            if (emailInput && emailInput.value.trim()) {
                const originalText = button.textContent;
                button.textContent = 'Готово!';
                button.classList.remove('btn-primary');
                button.classList.add('btn-success');
                emailInput.value = '';

                setTimeout(() => {
                    button.textContent = originalText;
                    button.classList.remove('btn-success');
                    button.classList.add('btn-primary');
                }, 2200);
            }
        });
    }

    // Обработка демонстрационной формы в модальном окне
    const modalForm = document.getElementById('modalForm');
    if (modalForm) {
        modalForm.addEventListener('submit', (event) => {
            event.preventDefault();
            modalForm.reset();
        });
    }
});