(() => {
  const viewButtons = document.querySelectorAll('[data-view]');
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('mainNav');

  function setActiveButton(mode) {
    viewButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.view === mode);
    });
  }

  function getAutoMode() {
    return window.innerWidth < 768 ? 'mobile' : 'desktop';
  }

  function applyView(view) {
    document.body.classList.remove('force-desktop', 'force-mobile');

    if (view === 'desktop') {
      document.body.classList.add('force-desktop');
      setActiveButton('desktop');
    } else if (view === 'mobile') {
      document.body.classList.add('force-mobile');
      setActiveButton('mobile');
    } else {
      setActiveButton(getAutoMode());
    }
  }

  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      const isAlreadyForced =
        (view === 'desktop' && document.body.classList.contains('force-desktop')) ||
        (view === 'mobile' && document.body.classList.contains('force-mobile'));

      // Повторный клик по активному ручному режиму возвращает автоматический режим
      if (isAlreadyForced) {
        applyView('auto');
      } else {
        applyView(view);
      }
    });
  });

  // Автоматическое переключение при изменении ширины окна
  window.addEventListener('resize', () => {
    const hasManualMode =
      document.body.classList.contains('force-desktop') ||
      document.body.classList.contains('force-mobile');

    if (!hasManualMode) {
      setActiveButton(getAutoMode());
    }
  });

  // Мобильное меню
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('nav--open');
      burger.setAttribute('aria-expanded', String(isOpen));
    });

    nav.addEventListener('click', (event) => {
      if (event.target.tagName === 'A') {
        nav.classList.remove('nav--open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Начальное состояние: автоматический режим
  setActiveButton(getAutoMode());
})();