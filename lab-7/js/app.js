(() => {
  'use strict';

  const root = document.documentElement;
  const mobileQuery = window.matchMedia('(max-width: 768px)');
  const viewButtons = [...document.querySelectorAll('.view-button[data-view]')];
  const viewStatus = document.getElementById('view-status');
  const menuToggle = document.querySelector('.menu-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const toast = document.getElementById('toast');
  let currentView = 'auto';
  let toastTimer;

  // Переключаем только CSS-состояние корневого элемента. DOM-разметка не пересоздаётся,
  // поэтому введённые значения полей, выбранные направления и сообщения форм сохраняются.
  function updateLayout() {
    root.dataset.layout = currentView === 'auto'
      ? (mobileQuery.matches ? 'mobile' : 'desktop')
      : currentView;
  }

  function selectView(view) {
    currentView = view;
    root.dataset.view = view;
    updateLayout();

    viewButtons.forEach((button) => {
      const active = button.dataset.view === view;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    const labels = {
      auto: 'Включён автоматический режим: представление меняется при ширине окна 768 пикселей.',
      desktop: 'Включён режим предварительного просмотра Desktop.',
      mobile: 'Включён режим предварительного просмотра Mobile.'
    };
    if (viewStatus) viewStatus.textContent = labels[view];
  }

  viewButtons.forEach((button) => {
    button.addEventListener('click', () => selectView(button.dataset.view));
  });

  // В автоматическом режиме Grid и Flexbox перестраиваются при пересечении порога 768 px.
  mobileQuery.addEventListener('change', () => {
    if (currentView === 'auto') updateLayout();
  });
  window.addEventListener('resize', () => {
    if (currentView === 'auto') updateLayout();
  }, { passive: true });
  selectView('auto');

  // Мобильная навигация.
  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Открыть меню' : 'Закрыть меню');
      primaryNav.classList.toggle('is-open', !isOpen);
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Открыть меню');
        primaryNav.classList.remove('is-open');
      });
    });
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 4200);
  }

  // Демонстрационная форма поиска тура: серверная отправка в учебном макете не используется.
  const tourSearch = document.getElementById('tour-search');
  if (tourSearch) {
    tourSearch.addEventListener('submit', (event) => {
      event.preventDefault();
      const destination = document.getElementById('destination').value;
      const month = document.getElementById('travel-month').value;
      const travelers = document.getElementById('travelers').value;
      const result = document.getElementById('search-result');
      const summary = `${destination}; ${month.toLowerCase()}; ${travelers.toLowerCase()}.`;
      if (result) result.textContent = `Запрос подготовлен: ${summary} Оставьте контакты ниже, и менеджер поможет с подбором.`;
      showToast('Параметры путешествия выбраны. Заполните форму в разделе «Контакты».');
    });
  }

  // Контактная форма демонстрирует проверку полей и обратную связь без отправки на сервер.
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;
      const name = new FormData(contactForm).get('name').toString().trim();
      const result = document.getElementById('contact-result');
      if (result) result.textContent = `Спасибо, ${name}! Форма проверена — в рабочем проекте здесь подключается отправка на сервер.`;
      contactForm.reset();
      showToast(`Спасибо, ${name}! Демонстрационная заявка успешно заполнена.`);
    });
  }

  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const emailInput = document.getElementById('newsletter-email');
      const result = document.getElementById('newsletter-result');
      if (!emailInput.reportValidity()) return;
      if (result) result.textContent = 'Адрес принят в демонстрационном режиме. Спасибо!';
      newsletterForm.reset();
    });
  }

  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
