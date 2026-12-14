'use strict';

/* Практическая работа 9, вариант 15: мини-магазин с корзиной.
   Каталог и корзина хранятся в массивах объектов. Все изменения интерфейса
   выполняются динамически через DOM без перезагрузки страницы. */

const products = [
  {
    id: 'p01', name: 'Наушники Studio One', category: 'Техника',
    description: 'Комфортные беспроводные наушники для музыки, работы и прогулок.',
    price: 5490, oldPrice: 6490, rating: 4.9, reviews: 128, stock: 12,
    image: 'images/headphones.svg', tag: 'ХИТ ПРОДАЖ', popularity: 98
  },
  {
    id: 'p02', name: 'Керамическая чашка', category: 'Для дома',
    description: 'Минималистичная чашка ручной формы для утреннего кофе или чая.',
    price: 890, oldPrice: null, rating: 4.8, reviews: 84, stock: 20,
    image: 'images/mug.svg', tag: 'НОВИНКА', popularity: 91
  },
  {
    id: 'p03', name: 'Рюкзак City Day', category: 'Аксессуары',
    description: 'Лёгкий городской рюкзак с отделением для ноутбука и удобными карманами.',
    price: 4290, oldPrice: 4990, rating: 4.9, reviews: 76, stock: 8,
    image: 'images/bag.svg', tag: '−14%', popularity: 95
  },
  {
    id: 'p04', name: 'Настольная лампа Form', category: 'Для дома',
    description: 'Лаконичная лампа с мягким направленным светом для рабочего стола.',
    price: 3190, oldPrice: null, rating: 4.7, reviews: 53, stock: 6,
    image: 'images/lamp.svg', tag: 'ВЫБОР РЕДАКЦИИ', popularity: 82
  },
  {
    id: 'p05', name: 'Кроссовки Everyday', category: 'Одежда',
    description: 'Универсальная пара на каждый день с мягкой подошвой и текстильным верхом.',
    price: 6990, oldPrice: 7990, rating: 4.8, reviews: 102, stock: 4,
    image: 'images/sneaker.svg', tag: '−12%', popularity: 89
  },
  {
    id: 'p06', name: 'Часы Minimal', category: 'Аксессуары',
    description: 'Сдержанный дизайн, который легко сочетается с повседневным стилем.',
    price: 8490, oldPrice: null, rating: 4.9, reviews: 64, stock: 7,
    image: 'images/watch.svg', tag: 'ПОДАРОК', popularity: 86
  },
  {
    id: 'p07', name: 'Колонка Pocket Sound', category: 'Техника',
    description: 'Компактная портативная колонка с чистым звучанием и удобной формой.',
    price: 3790, oldPrice: null, rating: 4.6, reviews: 47, stock: 11,
    image: 'images/speaker.svg', tag: 'КОМПАКТНАЯ', popularity: 77
  },
  {
    id: 'p08', name: 'Худи Soft Cotton', category: 'Одежда',
    description: 'Мягкое хлопковое худи свободного кроя для комфортных повседневных образов.',
    price: 4590, oldPrice: null, rating: 4.8, reviews: 91, stock: 9,
    image: 'images/hoodie.svg', tag: 'БЕСТСЕЛЛЕР', popularity: 93
  }
];

const STORAGE_KEY = 'moro-demo-cart-v1';
const FREE_DELIVERY_THRESHOLD = 5000;
const moneyFormatter = new Intl.NumberFormat('ru-RU');

const elements = {
  productGrid: document.querySelector('#product-grid'),
  catalogCount: document.querySelector('#catalog-count'),
  resultsMessage: document.querySelector('#results-message'),
  noResults: document.querySelector('#no-results'),
  searchInput: document.querySelector('#search-input'),
  sortSelect: document.querySelector('#sort-select'),
  categoryFilters: document.querySelector('#category-filters'),
  resetFilters: document.querySelector('#reset-filters'),
  cartEmpty: document.querySelector('#cart-empty'),
  cartContent: document.querySelector('#cart-content'),
  cartItems: document.querySelector('#cart-items'),
  cartHeadingCount: document.querySelector('#cart-heading-count'),
  headerCartCount: document.querySelector('#header-cart-count'),
  cartTotal: document.querySelector('#cart-total'),
  shippingProgressValue: document.querySelector('#shipping-progress-value'),
  shippingProgressBar: document.querySelector('#shipping-progress-bar'),
  shippingProgressText: document.querySelector('#shipping-progress-text'),
  checkoutButton: document.querySelector('#checkout-button'),
  goToCart: document.querySelector('#go-to-cart'),
  productDialog: document.querySelector('#product-dialog'),
  detailClose: document.querySelector('#detail-close'),
  detailImage: document.querySelector('#detail-image'),
  detailCategory: document.querySelector('#detail-category'),
  detailTitle: document.querySelector('#detail-title'),
  detailRating: document.querySelector('#detail-rating'),
  detailDescription: document.querySelector('#detail-description'),
  detailStock: document.querySelector('#detail-stock'),
  detailPrice: document.querySelector('#detail-price'),
  detailOldPrice: document.querySelector('#detail-old-price'),
  detailAddButton: document.querySelector('#detail-add-button'),
  toast: document.querySelector('#toast'),
  statusAnnouncer: document.querySelector('#status-announcer')
};

const state = {
  category: 'all',
  search: '',
  sort: 'popular',
  cart: loadCart()
};

let toastTimer = null;

function formatPrice(value) {
  return `${moneyFormatter.format(value)} ₽`;
}

function getProduct(productId) {
  return products.find((product) => product.id === productId) || null;
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(saved)) return [];

    // Восстанавливаем только существующие товары и корректные положительные количества.
    const restored = [];
    saved.forEach((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      const quantity = Number(item.quantity);
      if (!product || !Number.isInteger(quantity) || quantity <= 0) return;
      const safeQuantity = Math.min(quantity, product.stock);
      const existing = restored.find((entry) => entry.productId === product.id);
      if (existing) existing.quantity = Math.min(existing.quantity + safeQuantity, product.stock);
      else restored.push({ productId: product.id, quantity: safeQuantity });
    });
    return restored;
  } catch (error) {
    console.warn('Не удалось восстановить корзину:', error);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
  } catch (error) {
    // Работа магазина продолжается и без localStorage (например, в приватном режиме).
    console.warn('Сохранение корзины недоступно:', error);
  }
}

function announce(message) {
  elements.statusAnnouncer.textContent = '';
  window.requestAnimationFrame(() => { elements.statusAnnouncer.textContent = message; });
}

function showToast(message, type = 'success') {
  window.clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.toggle('error', type === 'error');
  elements.toast.classList.add('show');
  toastTimer = window.setTimeout(() => elements.toast.classList.remove('show'), 2600);
}

function getVisibleProducts() {
  const normalizedSearch = state.search.trim().toLocaleLowerCase('ru-RU');
  let visible = products.filter((product) => {
    const matchesCategory = state.category === 'all' || product.category === state.category;
    const searchText = `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase('ru-RU');
    return matchesCategory && (!normalizedSearch || searchText.includes(normalizedSearch));
  });

  switch (state.sort) {
    case 'price-asc':
      visible.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      visible.sort((a, b) => b.price - a.price);
      break;
    case 'name':
      visible.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
      break;
    default:
      visible.sort((a, b) => b.popularity - a.popularity);
  }
  return visible;
}

function createProductCard(product) {
  const article = document.createElement('article');
  article.className = 'product-card';
  article.dataset.productId = product.id;
  article.innerHTML = `
    <div class="product-visual">
      <img src="${product.image}" alt="${product.name}" loading="lazy">
      <span class="product-tag ${product.oldPrice ? 'sale' : ''}">${product.tag}</span>
    </div>
    <div class="product-details">
      <span class="product-category">${product.category}</span>
      <strong class="product-name" title="${product.name}">${product.name}</strong>
      <div class="product-rating" aria-label="Рейтинг ${product.rating} из 5">★ ${product.rating.toFixed(1)} <span>(${product.reviews})</span></div>
      <div class="product-price-row">
        <strong class="product-price">${formatPrice(product.price)}</strong>
        ${product.oldPrice ? `<span class="product-old-price">${formatPrice(product.oldPrice)}</span>` : ''}
      </div>
      <div class="product-actions">
        <button class="details-button" type="button" data-action="details" data-id="${product.id}">Подробнее</button>
        <button class="add-button" type="button" data-action="add" data-id="${product.id}" ${product.stock <= 0 ? 'disabled' : ''}>
          <span class="plus" aria-hidden="true">+</span> ${product.stock > 0 ? 'В корзину' : 'Нет в наличии'}
        </button>
      </div>
    </div>`;
  return article;
}

function renderCatalog() {
  const visibleProducts = getVisibleProducts();
  const fragment = document.createDocumentFragment();
  visibleProducts.forEach((product) => fragment.append(createProductCard(product)));
  elements.productGrid.replaceChildren(fragment);

  const total = visibleProducts.length;
  elements.catalogCount.textContent = `${total} ${getWordForm(total, 'товар', 'товара', 'товаров')}`;
  elements.noResults.hidden = total !== 0;
  elements.productGrid.hidden = total === 0;

  if (state.search || state.category !== 'all') {
    elements.resultsMessage.textContent = `Найдено: ${total} ${getWordForm(total, 'товар', 'товара', 'товаров')}`;
  } else {
    elements.resultsMessage.textContent = 'Показываем все товары';
  }
}

function getWordForm(number, one, few, many) {
  const abs = Math.abs(number) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (last > 1 && last < 5) return few;
  if (last === 1) return one;
  return many;
}

function getCartMetrics() {
  return state.cart.reduce((metrics, item) => {
    const product = getProduct(item.productId);
    if (!product) return metrics;
    metrics.units += item.quantity;
    metrics.total += product.price * item.quantity;
    return metrics;
  }, { units: 0, total: 0 });
}

function renderCart() {
  // Удаляем устаревшие позиции, если товар отсутствует в каталоге.
  state.cart = state.cart.filter((item) => getProduct(item.productId) && item.quantity > 0);
  const metrics = getCartMetrics();
  const isEmpty = state.cart.length === 0;

  elements.cartEmpty.hidden = !isEmpty;
  elements.cartContent.hidden = isEmpty;
  elements.cartHeadingCount.textContent = `(${metrics.units})`;
  elements.headerCartCount.textContent = metrics.units;
  elements.cartTotal.textContent = formatPrice(metrics.total);

  if (isEmpty) {
    elements.cartItems.replaceChildren();
    return;
  }

  const fragment = document.createDocumentFragment();
  state.cart.forEach((item) => {
    const product = getProduct(item.productId);
    if (!product) return;

    const article = document.createElement('article');
    article.className = 'cart-item';
    article.dataset.productId = product.id;
    article.innerHTML = `
      <div class="cart-item-image"><img src="${product.image}" alt="" loading="lazy"></div>
      <div class="cart-item-main">
        <div class="cart-item-top">
          <div>
            <strong class="cart-item-name" title="${product.name}">${product.name}</strong>
            <div class="cart-item-price">${formatPrice(product.price)} · ${formatPrice(product.price * item.quantity)} за позицию</div>
          </div>
          <button class="remove-item" type="button" data-action="remove" data-id="${product.id}" aria-label="Удалить ${product.name} из корзины" title="Удалить">×</button>
        </div>
        <div class="quantity-control" aria-label="Количество товара ${product.name}">
          <button type="button" data-action="decrease" data-id="${product.id}" ${item.quantity <= 1 ? 'disabled' : ''} aria-label="Уменьшить количество">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="increase" data-id="${product.id}" ${item.quantity >= product.stock ? 'disabled' : ''} aria-label="Увеличить количество">+</button>
        </div>
      </div>`;
    fragment.append(article);
  });
  elements.cartItems.replaceChildren(fragment);

  const progress = Math.min((metrics.total / FREE_DELIVERY_THRESHOLD) * 100, 100);
  elements.shippingProgressValue.textContent = `${Math.round(progress)}%`;
  elements.shippingProgressBar.style.width = `${progress}%`;
  if (metrics.total >= FREE_DELIVERY_THRESHOLD) {
    elements.shippingProgressText.textContent = 'Отлично! Вам доступна бесплатная доставка.';
  } else {
    elements.shippingProgressText.textContent = `Добавьте ещё ${formatPrice(FREE_DELIVERY_THRESHOLD - metrics.total)} для бесплатной доставки`;
  }
}

function openProductDetails(productId) {
  const product = getProduct(productId);
  if (!product) {
    showToast('Не удалось найти выбранный товар.', 'error');
    return;
  }

  // Подробности заполняются из объекта товара, а не из заранее заданной разметки.
  elements.detailImage.src = product.image;
  elements.detailImage.alt = product.name;
  elements.detailCategory.textContent = product.category.toLocaleUpperCase('ru-RU');
  elements.detailTitle.textContent = product.name;
  elements.detailRating.textContent = `★ ${product.rating.toFixed(1)} · ${product.reviews} отзывов`;
  elements.detailDescription.textContent = product.description;
  elements.detailStock.textContent = product.stock > 0
    ? `В наличии: ${product.stock} шт.`
    : 'Временно нет в наличии';
  elements.detailStock.classList.toggle('out-of-stock', product.stock <= 0);
  elements.detailPrice.textContent = formatPrice(product.price);
  elements.detailOldPrice.hidden = !product.oldPrice;
  elements.detailOldPrice.textContent = product.oldPrice ? formatPrice(product.oldPrice) : '';
  elements.detailAddButton.dataset.id = product.id;
  elements.detailAddButton.disabled = product.stock <= 0;
  elements.detailAddButton.innerHTML = product.stock > 0
    ? '<span class="plus" aria-hidden="true">+</span> В корзину'
    : 'Нет в наличии';

  if (typeof elements.productDialog.showModal === 'function') {
    elements.productDialog.showModal();
  } else {
    elements.productDialog.setAttribute('open', '');
    elements.productDialog.classList.add('is-open');
  }
  elements.detailClose.focus();
}

function closeProductDetails() {
  if (typeof elements.productDialog.close === 'function' && elements.productDialog.open) {
    elements.productDialog.close();
  } else {
    elements.productDialog.removeAttribute('open');
    elements.productDialog.classList.remove('is-open');
  }
}

function refreshInterface() {
  renderCatalog();
  renderCart();
  saveCart();
}

function addToCart(productId) {
  const product = getProduct(productId);
  if (!product) {
    showToast('Не удалось найти выбранный товар.', 'error');
    return false;
  }
  const cartItem = state.cart.find((item) => item.productId === productId);
  if (cartItem) {
    if (cartItem.quantity >= product.stock) {
      showToast(`Доступно только ${product.stock} шт. товара «${product.name}».`, 'error');
      return false;
    }
    cartItem.quantity += 1;
  } else {
    if (product.stock < 1) {
      showToast('Этот товар временно закончился.', 'error');
      return false;
    }
    state.cart.push({ productId, quantity: 1 });
  }
  refreshInterface();
  showToast(`«${product.name}» добавлен в корзину`);
  announce(`${product.name} добавлен в корзину. В корзине ${getCartMetrics().units} товаров.`);
  return true;
}

function changeQuantity(productId, delta) {
  const product = getProduct(productId);
  const item = state.cart.find((entry) => entry.productId === productId);
  if (!product || !item) {
    showToast('Позиция уже отсутствует в корзине.', 'error');
    refreshInterface();
    return;
  }

  const nextQuantity = item.quantity + delta;
  if (nextQuantity < 1) {
    showToast('Количество не может быть меньше одного. Удалите товар отдельной кнопкой.', 'error');
    return;
  }
  if (nextQuantity > product.stock) {
    showToast(`Нельзя добавить больше ${product.stock} шт. товара «${product.name}».`, 'error');
    return;
  }

  item.quantity = nextQuantity;
  refreshInterface();
  announce(`Количество товара ${product.name}: ${nextQuantity}. Итог: ${formatPrice(getCartMetrics().total)}.`);
}

function removeFromCart(productId) {
  const index = state.cart.findIndex((item) => item.productId === productId);
  if (index === -1) {
    showToast('Не удалось найти позицию для удаления.', 'error');
    refreshInterface();
    return;
  }
  const product = getProduct(productId);
  state.cart.splice(index, 1);
  refreshInterface();
  showToast(`«${product ? product.name : 'Товар'}» удалён из корзины`);
  announce(`Товар удалён. В корзине ${getCartMetrics().units} товаров. Сумма ${formatPrice(getCartMetrics().total)}.`);
}

function setCategory(category) {
  state.category = category;
  elements.categoryFilters.querySelectorAll('[data-category]').forEach((button) => {
    const isActive = button.dataset.category === category;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
  renderCatalog();
}

// Делегирование событий: обработчики работают и для карточек, созданных позже.
elements.productGrid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  if (button.dataset.action === 'details') openProductDetails(button.dataset.id);
  else if (button.dataset.action === 'add') addToCart(button.dataset.id);
});

elements.detailClose.addEventListener('click', closeProductDetails);
elements.productDialog.addEventListener('click', (event) => {
  // Клик по затемнённой области закрывает модальное окно.
  if (event.target === elements.productDialog) closeProductDetails();
});
elements.detailAddButton.addEventListener('click', () => {
  if (addToCart(elements.detailAddButton.dataset.id)) closeProductDetails();
});

elements.cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button || button.disabled) return;
  const { action, id } = button.dataset;
  if (action === 'increase') changeQuantity(id, 1);
  else if (action === 'decrease') changeQuantity(id, -1);
  else if (action === 'remove') removeFromCart(id);
});

elements.categoryFilters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-category]');
  if (button) setCategory(button.dataset.category);
});

elements.searchInput.addEventListener('input', (event) => {
  state.search = event.target.value;
  renderCatalog();
});

elements.sortSelect.addEventListener('change', (event) => {
  state.sort = event.target.value;
  renderCatalog();
});

elements.resetFilters.addEventListener('click', () => {
  state.category = 'all';
  state.search = '';
  state.sort = 'popular';
  elements.searchInput.value = '';
  elements.sortSelect.value = 'popular';
  setCategory('all');
});

elements.goToCart.addEventListener('click', () => {
  document.querySelector('#cart-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

elements.checkoutButton.addEventListener('click', () => {
  if (state.cart.length === 0) {
    showToast('Корзина пуста. Добавьте товары перед оформлением.', 'error');
    return;
  }
  showToast('Это демонстрационный магазин: оформление заказа не подключено.');
  announce(`Демонстрационный заказ на сумму ${formatPrice(getCartMetrics().total)}. Серверная обработка не настроена.`);
});

// Небольшое удобство: Ctrl/Cmd + K переводит фокус в поиск.
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    elements.searchInput.focus();
  }
});

// Начальная отрисовка строится из массива объектов, а не из статической разметки.
refreshInterface();
