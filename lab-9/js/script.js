'use strict';

/* ==========================================================================
   ПРАКТИЧЕСКАЯ РАБОТА 9. ИНТЕРАКТИВНОЕ ПРИЛОЖЕНИЕ HOTELHUB (DOM + JS)
   ========================================================================== */

const DAYS = [
  { day: 13, label: '13 окт' },
  { day: 14, label: '14 окт' },
  { day: 15, label: '15 окт' },
  { day: 16, label: '16 окт' },
  { day: 17, label: '17 окт' },
  { day: 18, label: '18 окт' },
  { day: 19, label: '19 окт' }
];

const STATUS_META = {
  confirmed: { label: 'Подтверждено', badge: 'badge-green', bar: 'bar-blue' },
  checkin:   { label: 'Заезд сегодня', badge: 'badge-blue', bar: 'bar-green' },
  unpaid:    { label: 'Ожидает оплаты', badge: 'badge-orange', bar: 'bar-orange' },
  new:       { label: 'Новое', badge: 'badge-blue', bar: 'bar-green' }
};

const SOURCE_META = {
  site:     { label: 'Официальный сайт', color: '#635bff', baseShare: 38 },
  booking:  { label: 'Booking.com', color: '#3b82f6', baseShare: 26 },
  ostrovok: { label: 'Островок', color: '#10b981', baseShare: 18 },
  yandex:   { label: 'Яндекс.Путешествия', color: '#f59e0b', baseShare: 12 },
  other:    { label: 'Другие', color: '#8b5cf6', baseShare: 6 }
};

const HOTELS_PRESETS = [
  {
    id: 'grand-plaza',
    name: 'Grand Plaza Hotel',
    rating: '4.8',
    baseCheckins: 86,
    dailyRevenue: [110000, 135000, 170000, 155000, 162300, 210000, 303380]
  },
  {
    id: 'aurora-bay',
    name: 'Aurora Bay Resort',
    rating: '4.9',
    baseCheckins: 64,
    dailyRevenue: [95000, 120000, 140000, 148000, 176500, 230000, 265000]
  }
];

/* Начальные данные, точно соответствующие макету */
const initialRooms = [
  // 5 номеров на сетке Ганта (101-105) + остальные 33 номера для точного баланса 24/8/4/2 = 38 номеров
  { number: '101', category: 'Стандарт', status: 'occupied', onGantt: true },
  { number: '102', category: 'Комфорт', status: 'occupied', onGantt: true },
  { number: '103', category: 'Комфорт', status: 'occupied', onGantt: true },
  { number: '104', category: 'Стандарт', status: 'cleaning', onGantt: true },
  { number: '105', category: 'Люкс', status: 'occupied', onGantt: true },
  // Остальные 33 номера: чтобы суммы были 24 свободных, 8 занятых, 4 уборка, 2 ремонт
  // Уже занято 4 (101,102,103,105), уборка 1 (104). Добавляем: 4 occupied, 3 cleaning, 2 repair, 24 free = 33
  ...['201', '202', '203', '204'].map(n => ({ number: n, category: 'Стандарт', status: 'occupied', onGantt: false })),
  ...['205', '206', '207'].map(n => ({ number: n, category: 'Комфорт', status: 'cleaning', onGantt: false })),
  ...['208', '209'].map(n => ({ number: n, category: 'Люкс', status: 'repair', onGantt: false })),
  ...Array.from({ length: 24 }, (_, i) => ({
    number: String(301 + i),
    category: i % 3 === 0 ? 'Люкс' : 'Стандарт',
    status: 'free',
    onGantt: false
  }))
];

let bookingsData = [
  {
    id: 'b1',
    roomNumber: '101',
    guestName: 'Иванов Алексей',
    category: 'Стандарт',
    startDay: 13,
    endDay: 15,
    status: 'confirmed',
    source: 'site',
    amount: 24000,
    guestsCount: 2,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'b2',
    roomNumber: '102',
    guestName: 'Смирнов Сергей',
    category: 'Комфорт',
    startDay: 14,
    endDay: 16,
    status: 'checkin',
    source: 'booking',
    amount: 31000,
    guestsCount: 2,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'b3',
    roomNumber: '103',
    guestName: 'Кузнецов Михаил',
    category: 'Комфорт',
    startDay: 15,
    endDay: 17,
    status: 'unpaid',
    source: 'ostrovok',
    amount: 28500,
    guestsCount: 1,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'b4',
    roomNumber: '104',
    guestName: 'Петрова Елена',
    category: 'Стандарт',
    startDay: 16,
    endDay: 18,
    status: 'confirmed',
    source: 'yandex',
    amount: 22000,
    guestsCount: 2,
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'b5',
    roomNumber: '105',
    guestName: 'Соколова Анна',
    category: 'Люкс',
    startDay: 17,
    endDay: 19,
    status: 'new',
    source: 'site',
    amount: 46000,
    guestsCount: 2,
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80'
  },
  // Дополнительные брони для 101 и 105 как на диаграмме Ганта
  {
    id: 'b6',
    roomNumber: '101',
    guestName: 'Смирнов С.',
    category: 'Стандарт',
    startDay: 16,
    endDay: 18,
    status: 'confirmed',
    source: 'site',
    amount: 21000,
    guestsCount: 1,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'b7',
    roomNumber: '104',
    guestName: 'Тех. обслуживание',
    category: 'Стандарт',
    startDay: 13,
    endDay: 15,
    status: 'unpaid',
    source: 'other',
    amount: 5000,
    guestsCount: 0,
    isTech: true,
    avatar: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'b8',
    roomNumber: '105',
    guestName: 'Кузнецов М.',
    category: 'Люкс',
    startDay: 16,
    endDay: 18,
    status: 'confirmed',
    source: 'booking',
    amount: 39000,
    guestsCount: 2,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80'
  }
];

let guestsData = [
  { id: 'g1', name: 'Иванов Алексей', room: '101', category: 'Стандарт', checkIn: '13 окт', checkOut: '15 окт', status: 'Заселен' },
  { id: 'g2', name: 'Петрова Елена', room: '102', category: 'Комфорт', checkIn: '14 окт', checkOut: '16 окт', status: 'Заселен' },
  { id: 'g3', name: 'Петров Дмитрий', room: '103', category: 'Комфорт', checkIn: '14 окт', checkOut: '16 окт', status: 'Заселен' },
  { id: 'g4', name: 'Соколова Елена', room: '105', category: 'Люкс', checkIn: '15 окт', checkOut: '17 окт', status: 'Заселен' }
];

/* Состояние приложения */
const state = {
  hotelIndex: 0,
  weekOffset: 0,
  rooms: JSON.parse(JSON.stringify(initialRooms)),
  bookings: JSON.parse(JSON.stringify(bookingsData)),
  guests: JSON.parse(JSON.stringify(guestsData)),
  selectedBookingId: null,
  activeRoomStatusFilter: null,
  revenueMode: 'daily',
  guestSearch: '',
  activeDonutSource: null,
  activeNav: 'dashboard'
};

/* DOM-элементы */
const els = {
  appShell: document.querySelector('.app-shell'),
  navItems: document.querySelectorAll('.nav-item'),
  navBookingsBadge: document.getElementById('navBookingsBadge'),
  pageTitle: document.getElementById('pageTitle'),
  pageSubtitle: document.getElementById('pageSubtitle'),
  dateRangeText: document.getElementById('dateRangeText'),
  calendarMonthLabel: document.getElementById('calendarMonthLabel'),
  btnPrevWeek: document.getElementById('btnPrevWeek'),
  btnNextWeek: document.getElementById('btnNextWeek'),
  kpiOccupancy: document.getElementById('kpiOccupancy'),
  kpiRevenue: document.getElementById('kpiRevenue'),
  kpiCheckins: document.getElementById('kpiCheckins'),
  kpiRating: document.getElementById('kpiRating'),
  kpiReviews: document.getElementById('kpiReviews'),
  ganttDaysHeader: document.getElementById('ganttDaysHeader'),
  ganttRows: document.getElementById('ganttRows'),
  recentBookingsList: document.getElementById('recentBookingsList'),
  mobileBookingsPreview: document.getElementById('mobileBookingsPreview'),
  chartRevenueTotal: document.getElementById('chartRevenueTotal'),
  lineChartWrap: document.getElementById('lineChartWrap'),
  revenueModeSelect: document.getElementById('revenueModeSelect'),
  donutChart: document.getElementById('donutChart'),
  donutCenterVal: document.getElementById('donutCenterVal'),
  sourcesLegend: document.getElementById('sourcesLegend'),
  guestsTableBody: document.getElementById('guestsTableBody'),
  guestSearchInput: document.getElementById('guestSearchInput'),
  countFree: document.getElementById('countFree'),
  countOccupied: document.getElementById('countOccupied'),
  countCleaning: document.getElementById('countCleaning'),
  countRepair: document.getElementById('countRepair'),
  roomStatusTiles: document.querySelectorAll('.status-tile'),
  sidebarHotelName: document.getElementById('sidebarHotelName'),
  sidebarHotelRating: document.getElementById('sidebarHotelRating'),
  mobileKpiOcc: document.getElementById('mobileKpiOcc'),
  mobileKpiRev: document.getElementById('mobileKpiRev'),
  globalAlert: document.getElementById('globalAlert'),
  toastContainer: document.getElementById('toastContainer'),

  // Модалка бронирования
  bookingModalBackdrop: document.getElementById('bookingModalBackdrop'),
  bookingModalTitle: document.getElementById('bookingModalTitle'),
  bookingForm: document.getElementById('bookingForm'),
  bookingEditId: document.getElementById('bookingEditId'),
  inputGuestName: document.getElementById('inputGuestName'),
  inputRoomSelect: document.getElementById('inputRoomSelect'),
  inputStartDay: document.getElementById('inputStartDay'),
  inputEndDay: document.getElementById('inputEndDay'),
  inputGuestsCount: document.getElementById('inputGuestsCount'),
  inputSource: document.getElementById('inputSource'),
  inputAmount: document.getElementById('inputAmount'),
  inputStatus: document.getElementById('inputStatus'),
  btnCloseBookingModal: document.getElementById('btnCloseBookingModal'),
  btnCancelBooking: document.getElementById('btnCancelBooking'),

  // Инфо-модалка
  infoModalBackdrop: document.getElementById('infoModalBackdrop'),
  infoModalTitle: document.getElementById('infoModalTitle'),
  infoModalBody: document.getElementById('infoModalBody'),
  btnCloseInfoModal: document.getElementById('btnCloseInfoModal')
};

/* ==========================================================================
   ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ И РАСЧЁТЫ
   ========================================================================== */

function formatMoney(num) {
  return Math.round(num).toLocaleString('ru-RU') + ' ₽';
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}"></i><span>${message}</span>`;
  els.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = '0.25s';
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

function showGlobalAlert(message, type = 'error') {
  els.globalAlert.textContent = message;
  els.globalAlert.className = `global-alert ${type}`;
  clearTimeout(showGlobalAlert._timer);
  showGlobalAlert._timer = setTimeout(() => {
    els.globalAlert.classList.add('hidden');
  }, 4500);
}

function getCurrentHotel() {
  return HOTELS_PRESETS[state.hotelIndex];
}

function getWeekDates() {
  const baseYear = 2026;
  const baseMonth = 9; // Октябрь (0-indexed)
  const startDay = 13 + state.weekOffset * 7;
  const startDate = new Date(baseYear, baseMonth, startDay);
  const endDate = new Date(baseYear, baseMonth, startDay + 6);

  const fmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });
  const monthFmt = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' });

  const monthLabel = monthFmt.format(startDate);
  const rangeLabel = `${startDate.getDate()} – ${endDate.getDate()} ${monthFmt.format(endDate)}`;

  return {
    startDay,
    monthLabel: monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1),
    rangeLabel
  };
}

function getFilteredBookingsForGantt() {
  if (!state.activeRoomStatusFilter) return state.bookings;
  const allowedRooms = new Set(
    state.rooms
      .filter(r => r.status === state.activeRoomStatusFilter)
      .map(r => r.number)
  );
  return state.bookings.filter(b => allowedRooms.has(b.roomNumber));
}

/* ==========================================================================
   ОТРИСОВКА KPI И СЧЁТЧИКОВ
   ========================================================================== */

function renderKpisAndCounters() {
  const hotel = getCurrentHotel();

  // Подсчёт статусов номеров
  const counts = state.rooms.reduce(
    (acc, room) => {
      acc[room.status] = (acc[room.status] || 0) + 1;
      return acc;
    },
    { free: 0, occupied: 0, cleaning: 0, repair: 0 }
  );

  els.countFree.textContent = counts.free;
  els.countOccupied.textContent = counts.occupied;
  els.countCleaning.textContent = counts.cleaning;
  els.countRepair.textContent = counts.repair;

  // Загрузка отеля = (occupied + cleaning) / total
  const totalRooms = state.rooms.length;
  const occupancyPct = Math.round(((counts.occupied + counts.cleaning) / totalRooms) * 100);

  // Выручка = базовая выручка недели + сумма добавленных/изменённых бронирований
  const baseRevenue = hotel.dailyRevenue.reduce((a, b) => a + b, 0);
  const customDelta = state.bookings
    .filter(b => b.id.startsWith('custom-'))
    .reduce((sum, b) => sum + Number(b.amount), 0);
  const totalRevenue = Math.max(0, baseRevenue + customDelta);

  // Заезды
  const customBookingsCount = state.bookings.filter(b => b.id.startsWith('custom-')).length;
  const checkinsTotal = hotel.baseCheckins + customBookingsCount;

  // Обновление DOM
  els.kpiOccupancy.textContent = `${occupancyPct}%`;
  els.mobileKpiOcc.textContent = `${occupancyPct}%`;

  els.kpiRevenue.textContent = formatMoney(totalRevenue);
  els.mobileKpiRev.textContent = formatMoney(totalRevenue);
  els.chartRevenueTotal.textContent = formatMoney(totalRevenue);
  els.donutCenterVal.textContent = formatMoney(totalRevenue);

  els.kpiCheckins.textContent = checkinsTotal;
  els.kpiRating.textContent = hotel.rating;
  els.sidebarHotelName.textContent = hotel.name;
  els.sidebarHotelRating.textContent = hotel.rating;

  els.navBookingsBadge.textContent = state.bookings.length;

  return { totalRevenue, occupancyPct, counts };
}

/* ==========================================================================
   ОТРИСОВКА СЕТКИ ЗАНЯТОСТИ (GANTT)
   ========================================================================== */

function renderGantt() {
  const { startDay, monthLabel, rangeLabel } = getWeekDates();
  els.calendarMonthLabel.textContent = monthLabel;
  els.dateRangeText.textContent = rangeLabel;

  // Заголовок дней
  els.ganttDaysHeader.innerHTML = `<div class="gantt-day-cell" style="border-left:none;">Номер</div>`;
  DAYS.forEach((d, idx) => {
    const actualDay = startDay + idx;
    els.ganttDaysHeader.insertAdjacentHTML(
      'beforeend',
      `<div class="gantt-day-cell">${actualDay} окт</div>`
    );
  });

  // Строки номеров (101–105 на Ганте + при желании все остальные, но по макету 101-105)
  const ganttRooms = state.rooms.filter(r => r.onGantt);
  els.ganttRows.innerHTML = '';

  ganttRooms.forEach(room => {
    const row = document.createElement('div');
    row.className = 'gantt-row';

    const label = document.createElement('div');
    label.className = 'gantt-room-label';
    label.textContent = room.number;
    row.appendChild(label);

    // Находим бронирования для этого номера в текущем диапазоне
    const roomBookings = state.bookings.filter(b => b.roomNumber === room.number);

    // Проверяем, перекрывает ли бронь каждый день из 7
    const slots = [];
    for (let i = 0; i < 7; i++) {
      const dayNum = startDay + i;
      const booking = roomBookings.find(b => dayNum >= b.startDay && dayNum < b.endDay);
      slots.push({ dayNum, booking });
    }

    // Отрисовываем ячейки с учётом объединения плашек (упрощённо: плашка на каждый день или span)
    const renderedBookings = new Set();
    for (let i = 0; i < 7; i++) {
      const dayNum = startDay + i;
      const slotData = slots[i];
      const slot = document.createElement('div');
      slot.className = 'gantt-slot';

      if (room.status === 'cleaning') slot.classList.add('room-cleaning');
      if (room.status === 'repair') slot.classList.add('room-repair');

      if (slotData.booking) {
        const b = slotData.booking;
        if (!renderedBookings.has(b.id)) {
          renderedBookings.add(b.id);
          const duration = Math.min(7 - i, b.endDay - dayNum);
          // Если бронь начинается раньше начала недели, рисуем с первого слота
          const span = Math.max(1, duration);

          const bar = document.createElement('div');
          const meta = STATUS_META[b.status] || STATUS_META.confirmed;
          bar.className = `gantt-bar ${b.isTech ? 'bar-grey' : meta.bar}`;
          if (state.selectedBookingId === b.id) bar.classList.add('selected');
          bar.style.width = `calc(${span * 100}% + ${(span - 1) * 1}px)`;
          bar.style.zIndex = '3';
          bar.textContent = b.guestName;
          bar.title = `${b.guestName} (${b.roomNumber}) • ${b.startDay}–${b.endDay} окт • ${meta.label}`;

          bar.addEventListener('click', (e) => {
            e.stopPropagation();
            selectBooking(b.id);
          });

          slot.appendChild(bar);

          // Пропускаем следующие ячейки, перекрытые этой плашкой
          for (let k = 1; k < span; k++) {
            i++;
          }
        }
      } else {
        slot.addEventListener('click', () => {
          openBookingModal(null, {
            roomNumber: room.number,
            startDay: dayNum,
            endDay: Math.min(dayNum + 2, startDay + 7)
          });
        });
      }

      row.appendChild(slot);
    }

    els.ganttRows.appendChild(row);
  });
}

/* ==========================================================================
   ОТРИСОВКА ПОСЛЕДНИХ БРОНИРОВАНИЙ + МОБИЛЬНОГО ПРЕВЬЮ
   ========================================================================== */

function renderRecentBookings() {
  els.recentBookingsList.innerHTML = '';

  state.bookings.slice(0, 6).forEach(b => {
    const meta = STATUS_META[b.status] || STATUS_META.confirmed;
    const item = document.createElement('div');
    item.className = `booking-item ${state.selectedBookingId === b.id ? 'selected' : ''}`;

    item.innerHTML = `
      <img src="${b.avatar}" alt="${b.guestName}" class="booking-thumb" />
      <div>
        <div class="booking-room">Номер ${b.roomNumber}</div>
        <div class="booking-guest">${b.guestName}</div>
        <div class="booking-dates">${b.startDay}–${b.endDay} окт • ${formatMoney(b.amount)}</div>
      </div>
      <div class="booking-right">
        <span class="badge ${meta.badge}">${meta.label}</span>
        <div class="booking-mini-actions">
          <button class="mini-action-btn" title="Редактировать" data-edit="${b.id}">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button class="mini-action-btn" title="Следующий статус" data-cycle="${b.id}">
            <i class="fa-solid fa-rotate"></i>
          </button>
          <button class="mini-action-btn delete" title="Удалить" data-delete="${b.id}">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `;

    item.addEventListener('click', (e) => {
      const editId = e.target.closest('[data-edit]')?.dataset.edit;
      const deleteId = e.target.closest('[data-delete]')?.dataset.delete;
      const cycleId = e.target.closest('[data-cycle]')?.dataset.cycle;

      if (editId) {
        e.stopPropagation();
        openBookingModal(editId);
      } else if (deleteId) {
        e.stopPropagation();
        deleteBooking(deleteId);
      } else if (cycleId) {
        e.stopPropagation();
        cycleBookingStatus(cycleId);
      } else {
        selectBooking(b.id);
      }
    });

    els.recentBookingsList.appendChild(item);
  });

  // Мобильное превью (топ-3)
  els.mobileBookingsPreview.innerHTML = '';
  state.bookings.slice(0, 3).forEach(b => {
    const div = document.createElement('div');
    div.className = 'phone-booking-item';
    div.innerHTML = `
      <img src="${b.avatar}" alt="${b.guestName}" />
      <div>
        <strong>${b.guestName}</strong>
        <span>Номер ${b.roomNumber} • ${b.startDay}–${b.endDay} окт</span>
      </div>
    `;
    els.mobileBookingsPreview.appendChild(div);
  });
}

function selectBooking(id) {
  state.selectedBookingId = state.selectedBookingId === id ? null : id;
  renderGantt();
  renderRecentBookings();
}

function cycleBookingStatus(id) {
  const order = ['new', 'unpaid', 'confirmed', 'checkin'];
  const booking = state.bookings.find(b => b.id === id);
  if (!booking) return;

  const nextIdx = (order.indexOf(booking.status) + 1) % order.length;
  booking.status = order[nextIdx];
  const label = STATUS_META[booking.status].label;

  renderAll();
  showToast(`Статус брони «${booking.guestName}» изменён на «${label}»`);
}

function deleteBooking(id) {
  const index = state.bookings.findIndex(b => b.id === id);
  if (index === -1) return;

  const removed = state.bookings.splice(index, 1)[0];
  if (state.selectedBookingId === id) state.selectedBookingId = null;

  renderAll();
  showToast(`Бронирование «${removed.guestName}» удалено`, 'success');
}

/* ==========================================================================
   ГРАФИК ВЫРУЧКИ (SVG LINE CHART)
   ========================================================================== */

function renderRevenueChart(totalRevenue) {
  const hotel = getCurrentHotel();
  const { startDay } = getWeekDates();

  // Масштабируем дневную выручку пропорционально, если добавлены новые брони
  const baseSum = hotel.dailyRevenue.reduce((a, b) => a + b, 0);
  const ratio = totalRevenue / baseSum;

  let values = hotel.dailyRevenue.map(v => Math.round(v * ratio));

  if (state.revenueMode === 'cumulative') {
    let acc = 0;
    values = values.map(v => (acc += v));
  }

  const width = 420;
  const height = 155;
  const padX = 32;
  const padY = 26;
  const maxVal = Math.max(...values) * 1.12;
  const minVal = state.revenueMode === 'cumulative' ? 0 : Math.min(...values) * 0.75;

  const points = values.map((val, idx) => {
    const x = padX + (idx * (width - padX * 2)) / (values.length - 1);
    const y = height - padY - ((val - minVal) / (maxVal - minVal || 1)) * (height - padY * 2);
    return { x, y, val, day: startDay + idx, idx };
  });

  const polylinePts = points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPts = `${padX},${height - padY} ${polylinePts} ${width - padX},${height - padY}`;

  // Выделенная точка (17 окт / индекс 4)
  const highlightIdx = 4;
  const hl = points[highlightIdx];

  let svgHtml = `
    <svg class="line-chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#635bff" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#635bff" stop-opacity="0.0"/>
        </linearGradient>
      </defs>

      <!-- Горизонтальные линии сетки -->
      <line x1="${padX}" y1="${padY}" x2="${width - padX}" y2="${padY}" stroke="#e7eaf4" stroke-dasharray="3 3"/>
      <line x1="${padX}" y1="${(height) / 2}" x2="${width - padX}" y2="${(height) / 2}" stroke="#e7eaf4" stroke-dasharray="3 3"/>
      <line x1="${padX}" y1="${height - padY}" x2="${width - padX}" y2="${height - padY}" stroke="#d9dff0"/>

      <!-- Заливка под графиком -->
      <polygon points="${areaPts}" fill="url(#areaGrad)"/>

      <!-- Линия -->
      <polyline points="${polylinePts}" fill="none" stroke="#635bff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  `;

  // Точки и подписи дат
  points.forEach(p => {
    const isHl = p.idx === highlightIdx;
    svgHtml += `
      <circle class="chart-point" cx="${p.x}" cy="${p.y}" r="${isHl ? 5 : 3.5}"
        fill="${isHl ? '#635bff' : '#fff'}" stroke="#635bff" stroke-width="2.5"
        data-idx="${p.idx}">
        <title>${p.day} окт: ${formatMoney(p.val)}</title>
      </circle>
      <text x="${p.x}" y="${height - 8}" text-anchor="middle" font-size="10" fill="#7b819b">${p.day} окт</text>
    `;
  });

  // Всплывающая подпись над 17 окт (как в макете)
  if (hl) {
    const tipX = Math.min(Math.max(hl.x - 38, 6), width - 86);
    const tipY = Math.max(hl.y - 30, 4);
    svgHtml += `
      <rect class="chart-tooltip-box" x="${tipX}" y="${tipY}" width="78" height="19" rx="5"/>
      <text class="chart-tooltip-text" x="${tipX + 39}" y="${tipY + 13}" text-anchor="middle">${formatMoney(hl.val)}</text>
    `;
  }

  svgHtml += `</svg>`;
  els.lineChartWrap.innerHTML = svgHtml;

  // Интерактивность клика по точке
  els.lineChartWrap.querySelectorAll('.chart-point').forEach(circle => {
    circle.addEventListener('click', () => {
      const idx = Number(circle.dataset.idx);
      const p = points[idx];
      showToast(`${p.day} октября: выручка ${formatMoney(p.val)}`);
    });
  });
}

/* ==========================================================================
   КРУГОВАЯ ДИАГРАММА ИСТОЧНИКОВ (DONUT SVG)
   ========================================================================== */

function renderSourcesDonut(totalRevenue) {
  const sources = Object.entries(SOURCE_META);
  const totalBase = sources.reduce((s, [, v]) => s + v.baseShare, 0);

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  els.donutChart.innerHTML = '';
  els.sourcesLegend.innerHTML = '';

  sources.forEach(([key, meta]) => {
    const pct = Math.round((meta.baseShare / totalBase) * 100);
    const dash = (meta.baseShare / totalBase) * circumference;

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '90');
    circle.setAttribute('cy', '90');
    circle.setAttribute('r', String(radius));
    circle.setAttribute('class', `donut-segment ${state.activeDonutSource === key ? 'active' : ''}`);
    circle.setAttribute('stroke', meta.color);
    circle.setAttribute('stroke-dasharray', `${dash} ${circumference - dash}`);
    circle.setAttribute('stroke-dashoffset', String(-offset));

    circle.addEventListener('click', () => {
      state.activeDonutSource = state.activeDonutSource === key ? null : key;
      const amount = Math.round((totalRevenue * meta.baseShare) / totalBase);
      if (state.activeDonutSource) {
        showToast(`Источник «${meta.label}»: ${pct}% (${formatMoney(amount)})`);
      }
      renderSourcesDonut(totalRevenue);
    });

    els.donutChart.appendChild(circle);
    offset += dash;

    const row = document.createElement('div');
    row.className = 'source-row';
    row.innerHTML = `
      <span class="source-name">
        <i class="source-dot" style="background:${meta.color}"></i>
        ${meta.label}
      </span>
      <span class="source-pct">${pct}%</span>
    `;
    row.addEventListener('click', () => {
      state.activeDonutSource = state.activeDonutSource === key ? null : key;
      renderSourcesDonut(totalRevenue);
    });
    els.sourcesLegend.appendChild(row);
  });
}

/* ==========================================================================
   СПИСОК ГОСТЕЙ
   ========================================================================== */

function renderGuestsTable() {
  const query = state.guestSearch.trim().toLowerCase();
  const filtered = state.guests.filter(g =>
    !query ||
    g.name.toLowerCase().includes(query) ||
    g.room.toLowerCase().includes(query) ||
    g.category.toLowerCase().includes(query)
  );

  els.guestsTableBody.innerHTML = '';

  if (filtered.length === 0) {
    els.guestsTableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; color:#7b819b; padding:18px;">
          Гости по запросу не найдены
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach(g => {
    const tr = document.createElement('tr');
    const initials = g.name.split(' ').map(w => w[0]).join('').slice(0, 2);

    tr.innerHTML = `
      <td>
        <div class="guest-cell">
          <span class="guest-avatar">${initials}</span>
          <span>${g.name}</span>
        </div>
      </td>
      <td>${g.room}</td>
      <td>${g.category}</td>
      <td>${g.checkIn}</td>
      <td>${g.checkOut}</td>
      <td><span class="badge badge-green">${g.status}</span></td>
      <td>
        <button class="checkout-btn" data-guest-id="${g.id}">Выселить</button>
      </td>
    `;
    els.guestsTableBody.appendChild(tr);
  });

  els.guestsTableBody.querySelectorAll('.checkout-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.guestId;
      checkoutGuest(id);
    });
  });
}

function checkoutGuest(id) {
  const idx = state.guests.findIndex(g => g.id === id);
  if (idx === -1) return;

  const guest = state.guests.splice(idx, 1)[0];
  // Меняем статус номера на "Уборка"
  const room = state.rooms.find(r => r.number === guest.room);
  if (room) room.status = 'cleaning';

  renderAll();
  showToast(`Гость ${guest.name} выселен. Номер ${guest.room} переведён в статус «Уборка»`);
}

/* ==========================================================================
   ФИЛЬТРАЦИЯ ПО СТАТУСАМ НОМЕРОВ
   ========================================================================== */

function renderRoomStatusFilterState() {
  els.roomStatusTiles.forEach(tile => {
    const status = tile.dataset.statusFilter;
    tile.classList.toggle('active', state.activeRoomStatusFilter === status);
  });
}

/* ==========================================================================
   МОДАЛЬНОЕ ОКНО БРОНИРОВАНИЯ И ВАЛИДАЦИЯ
   ========================================================================== */

function populateBookingFormSelects() {
  // Номера
  els.inputRoomSelect.innerHTML = state.rooms
    .map(r => `<option value="${r.number}">№ ${r.number} (${r.category})</option>`)
    .join('');

  // Дни недели
  const { startDay } = getWeekDates();
  const options = DAYS.map((d, idx) => {
    const dayNum = startDay + idx;
    return `<option value="${dayNum}">${dayNum} октября</option>`;
  }).join('');

  els.inputStartDay.innerHTML = options;
  els.inputEndDay.innerHTML = options;
}

function clearFormErrors() {
  els.bookingForm.querySelectorAll('.field-error').forEach(el => (el.textContent = ''));
  els.bookingForm.querySelectorAll('input, select').forEach(el => {
    el.classList.remove('invalid', 'valid');
  });
}

function openBookingModal(editId = null, preset = null) {
  populateBookingFormSelects();
  clearFormErrors();

  if (editId) {
    const b = state.bookings.find(item => item.id === editId);
    if (!b) return;

    els.bookingModalTitle.textContent = 'Редактировать бронирование';
    els.bookingEditId.value = b.id;
    els.inputGuestName.value = b.guestName;
    els.inputRoomSelect.value = b.roomNumber;
    els.inputStartDay.value = String(b.startDay);
    els.inputEndDay.value = String(b.endDay);
    els.inputGuestsCount.value = b.guestsCount;
    els.inputSource.value = b.source;
    els.inputAmount.value = b.amount;
    els.inputStatus.value = b.status;
  } else {
    els.bookingModalTitle.textContent = 'Новое бронирование';
    els.bookingEditId.value = '';
    els.inputGuestName.value = '';

    const { startDay } = getWeekDates();
    if (preset) {
      els.inputRoomSelect.value = preset.roomNumber;
      els.inputStartDay.value = String(preset.startDay);
      els.inputEndDay.value = String(Math.min(preset.endDay, startDay + 6));
    } else {
      els.inputStartDay.value = String(startDay);
      els.inputEndDay.value = String(startDay + 2);
    }

    els.inputGuestsCount.value = '2';
    els.inputSource.value = 'site';
    els.inputAmount.value = '18500';
    els.inputStatus.value = 'confirmed';
  }

  els.bookingModalBackdrop.classList.remove('hidden');
  els.inputGuestName.focus();
}

function closeBookingModal() {
  els.bookingModalBackdrop.classList.add('hidden');
}

function validateBookingForm() {
  clearFormErrors();
  let isValid = true;

  const editId = els.bookingEditId.value;
  const guestName = els.inputGuestName.value.trim();
  const roomNumber = els.inputRoomSelect.value;
  const startDay = Number(els.inputStartDay.value);
  const endDay = Number(els.inputEndDay.value);
  const guestsCount = Number(els.inputGuestsCount.value);
  const amount = Number(els.inputAmount.value);

  // 1. Имя гостя
  if (guestName.length < 2) {
    els.inputGuestName.classList.add('invalid');
    document.getElementById('errGuestName').textContent = 'Введите имя гостя (минимум 2 символа)';
    isValid = false;
  } else {
    els.inputGuestName.classList.add('valid');
  }

  // 2. Даты
  if (endDay <= startDay) {
    els.inputEndDay.classList.add('invalid');
    document.getElementById('errEndDay').textContent = 'Дата выезда должна быть позже даты заезда';
    isValid = false;
  } else {
    els.inputEndDay.classList.add('valid');
  }

  // 3. Количество гостей
  if (!Number.isInteger(guestsCount) || guestsCount < 1 || guestsCount > 6) {
    els.inputGuestsCount.classList.add('invalid');
    document.getElementById('errGuestsCount').textContent = 'Допустимо от 1 до 6 гостей';
    isValid = false;
  } else {
    els.inputGuestsCount.classList.add('valid');
  }

  // 4. Сумма
  if (isNaN(amount) || amount < 1000 || amount > 500000) {
    els.inputAmount.classList.add('invalid');
    document.getElementById('errAmount').textContent = 'Сумма должна быть от 1 000 до 500 000 ₽';
    isValid = false;
  } else {
    els.inputAmount.classList.add('valid');
  }

  // 5. Проверка дубликата / пересечения дат по номеру
  const conflict = state.bookings.find(b => {
    if (b.id === editId) return false;
    if (b.roomNumber !== roomNumber) return false;
    return startDay < b.endDay && endDay > b.startDay;
  });

  if (conflict) {
    els.inputRoomSelect.classList.add('invalid');
    document.getElementById('errRoom').textContent =
      `Номер ${roomNumber} уже занят гостем «${conflict.guestName}» (${conflict.startDay}–${conflict.endDay} окт)`;
    isValid = false;
  } else {
    els.inputRoomSelect.classList.add('valid');
  }

  return isValid;
}

function handleBookingSubmit(e) {
  e.preventDefault();
  if (!validateBookingForm()) {
    showGlobalAlert('Проверьте корректность полей формы бронирования', 'error');
    return;
  }

  const editId = els.bookingEditId.value;
  const roomNumber = els.inputRoomSelect.value;
  const roomObj = state.rooms.find(r => r.number === roomNumber);
  const category = roomObj ? roomObj.category : 'Стандарт';

  const payload = {
    roomNumber,
    guestName: els.inputGuestName.value.trim(),
    category,
    startDay: Number(els.inputStartDay.value),
    endDay: Number(els.inputEndDay.value),
    guestsCount: Number(els.inputGuestsCount.value),
    source: els.inputSource.value,
    amount: Number(els.inputAmount.value),
    status: els.inputStatus.value,
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
  };

  if (editId) {
    const existing = state.bookings.find(b => b.id === editId);
    if (existing) {
      Object.assign(existing, payload);
      showToast(`Бронирование «${existing.guestName}» обновлено`);
    }
  } else {
    const newBooking = {
      id: 'custom-' + Date.now(),
      ...payload
    };
    state.bookings.unshift(newBooking);

    // Обновляем статус номера
    if (roomObj) roomObj.status = 'occupied';

    // Добавляем в список гостей, если статус подтвержден/заезд
    state.guests.unshift({
      id: 'g-' + Date.now(),
      name: newBooking.guestName,
      room: newBooking.roomNumber,
      category: newBooking.category,
      checkIn: `${newBooking.startDay} окт`,
      checkOut: `${newBooking.endDay} окт`,
      status: 'Заселен'
    });

    showToast(`Бронирование «${newBooking.guestName}» добавлено в систему`);
  }

  closeBookingModal();
  renderAll();
}

/* ==========================================================================
   ДОПОЛНИТЕЛЬНЫЕ МОДАЛЬНЫЕ ОКНА (ВСЕ БРОНИРОВАНИЯ, НОМЕРА, СМЕНА ОТЕЛЯ)
   ========================================================================== */

function openInfoModal(title, htmlContent) {
  els.infoModalTitle.textContent = title;
  els.infoModalBody.innerHTML = htmlContent;
  els.infoModalBackdrop.classList.remove('hidden');
}

function closeInfoModal() {
  els.infoModalBackdrop.classList.add('hidden');
}

function showAllBookingsModal() {
  const rows = state.bookings.map(b => {
    const meta = STATUS_META[b.status] || STATUS_META.confirmed;
    return `
      <tr>
        <td><strong>№ ${b.roomNumber}</strong></td>
        <td>${b.guestName}</td>
        <td>${b.startDay}–${b.endDay} окт</td>
        <td>${SOURCE_META[b.source]?.label || 'Другое'}</td>
        <td>${formatMoney(b.amount)}</td>
        <td><span class="badge ${meta.badge}">${meta.label}</span></td>
      </tr>
    `;
  }).join('');

  openInfoModal(
    'Все бронирования отеля',
    `
      <div style="display:flex; justify-content:space-between; margin-bottom:12px;">
        <span>Всего записей: <strong>${state.bookings.length}</strong></span>
        <button class="btn btn-primary" id="modalAddBookingBtn">+ Добавить бронь</button>
      </div>
      <table class="guests-table">
        <thead>
          <tr><th>Номер</th><th>Гость</th><th>Даты</th><th>Источник</th><th>Сумма</th><th>Статус</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `
  );

  document.getElementById('modalAddBookingBtn')?.addEventListener('click', () => {
    closeInfoModal();
    openBookingModal();
  });
}

function showManageRoomsModal() {
  const rows = state.rooms.map(r => {
    const statusMap = {
      free: 'Свободен',
      occupied: 'Занят',
      cleaning: 'Уборка',
      repair: 'Ремонт'
    };
    return `
      <tr>
        <td><strong>№ ${r.number}</strong></td>
        <td>${r.category}</td>
        <td>${statusMap[r.status]}</td>
        <td>
          <select class="select-control room-status-changer" data-room="${r.number}">
            <option value="free" ${r.status === 'free' ? 'selected' : ''}>Свободен</option>
            <option value="occupied" ${r.status === 'occupied' ? 'selected' : ''}>Занят</option>
            <option value="cleaning" ${r.status === 'cleaning' ? 'selected' : ''}>Уборка</option>
            <option value="repair" ${r.status === 'repair' ? 'selected' : ''}>Ремонт</option>
          </select>
        </td>
      </tr>
    `;
  }).join('');

  openInfoModal(
    'Управление статусами номеров (все 38 номеров)',
    `
      <p style="margin-bottom:10px; color:#7b819b; font-size:12.5px;">
        Измените статус любого номера — показатели загрузки и счётчики обновятся автоматически.
      </p>
      <table class="guests-table">
        <thead>
          <tr><th>Номер</th><th>Категория</th><th>Текущий статус</th><th>Изменить статус</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `
  );

  document.querySelectorAll('.room-status-changer').forEach(select => {
    select.addEventListener('change', (e) => {
      const roomNum = select.dataset.room;
      const newStatus = e.target.value;
      const room = state.rooms.find(r => r.number === roomNum);
      if (room) {
        room.status = newStatus;
        renderAll();
        showToast(`Номер ${roomNum}: статус изменён`);
      }
    });
  });
}

function showSwitchHotelModal() {
  const html = HOTELS_PRESETS.map((h, idx) => `
    <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; border:1px solid #e7eaf4; border-radius:12px; margin-bottom:10px;">
      <div>
        <strong>${h.name}</strong>
        <div style="font-size:12px; color:#7b819b;">Рейтинг: ★ ${h.rating}</div>
      </div>
      <button class="btn ${idx === state.hotelIndex ? 'btn-secondary' : 'btn-primary'}" data-hotel-idx="${idx}">
        ${idx === state.hotelIndex ? 'Текущий' : 'Выбрать'}
      </button>
    </div>
  `).join('');

  openInfoModal('Сменить отель', html);

  document.querySelectorAll('[data-hotel-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.hotelIndex = Number(btn.dataset.hotelIdx);
      closeInfoModal();
      renderAll();
      showToast(`Выбран отель: ${getCurrentHotel().name}`);
    });
  });
}

/* ==========================================================================
   НАВИГАЦИЯ И ФИЛЬТРЫ
   ========================================================================== */

function handleNavClick(navKey, button) {
  els.navItems.forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  state.activeNav = navKey;

  const titles = {
    dashboard: ['Панель управления', 'Добро пожаловать, Иван! Вот обзор ключевых показателей вашего отеля.'],
    bookings: ['Бронирования', 'Управление всеми бронями, статусами и заездами гостей.'],
    rooms: ['Номера отеля', 'Контроль статусов и загрузки номерного фонда.'],
    guests: ['Гости', 'Текущие постояльцы и история заселений.'],
    rates: ['Тарифы', 'Сезонные тарифы и правила ценообразования.'],
    services: ['Услуги', 'Дополнительные услуги и заказ в номер.'],
    finance: ['Финансы', 'Выручка, источники бронирований и отчётность.'],
    analytics: ['Аналитика', 'Показатели загрузки, рейтингов и динамики.'],
    reviews: ['Отзывы', 'Средний рейтинг 4.8 на основе 124 отзывов.'],
    settings: ['Настройки', 'Параметры системы управления отелем.']
  };

  const [title, subtitle] = titles[navKey] || titles.dashboard;
  els.pageTitle.textContent = title;
  els.pageSubtitle.textContent = subtitle;

  if (navKey === 'bookings') {
    showAllBookingsModal();
  } else if (navKey === 'rooms') {
    showManageRoomsModal();
  } else if (navKey === 'guests') {
    document.getElementById('sectionGuests')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } else if (navKey === 'finance' || navKey === 'analytics') {
    document.getElementById('sectionRevenue')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

/* ==========================================================================
   ПОЛНАЯ ПЕРЕРИСОВКА ИНТЕРФЕЙСА
   ========================================================================== */

function renderAll() {
  const metrics = renderKpisAndCounters();
  renderGantt();
  renderRecentBookings();
  renderRevenueChart(metrics.totalRevenue);
  renderSourcesDonut(metrics.totalRevenue);
  renderGuestsTable();
  renderRoomStatusFilterState();

  // Сохраняем состояние в localStorage (дополнительная возможность по практикуму)
  try {
    localStorage.setItem('hotelhub_state_v1', JSON.stringify({
      hotelIndex: state.hotelIndex,
      rooms: state.rooms,
      bookings: state.bookings,
      guests: state.guests
    }));
  } catch (_) {
    // Игнорируем ошибки приватного режима
  }
}

function loadSavedStateIfExists() {
  try {
    const raw = localStorage.getItem('hotelhub_state_v1');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed.rooms && parsed.bookings && parsed.guests) {
      state.hotelIndex = parsed.hotelIndex || 0;
      state.rooms = parsed.rooms;
      state.bookings = parsed.bookings;
      state.guests = parsed.guests;
    }
  } catch (_) {}
}

/* ==========================================================================
   ИНИЦИАЛИЗАЦИЯ И ОБРАБОТЧИКИ СОБЫТИЙ
   ========================================================================== */

function initEventListeners() {
  // Навигация
  els.navItems.forEach(btn => {
    btn.addEventListener('click', () => handleNavClick(btn.dataset.nav, btn));
  });

  // Переключение недель
  els.btnPrevWeek.addEventListener('click', () => {
    state.weekOffset -= 1;
    renderGantt();
    renderRevenueChart(renderKpisAndCounters().totalRevenue);
  });

  els.btnNextWeek.addEventListener('click', () => {
    state.weekOffset += 1;
    renderGantt();
    renderRevenueChart(renderKpisAndCounters().totalRevenue);
  });

  // Режим графика выручки
  els.revenueModeSelect.addEventListener('change', (e) => {
    state.revenueMode = e.target.value;
    const metrics = renderKpisAndCounters();
    renderRevenueChart(metrics.totalRevenue);
  });

  // Поиск по гостям
  els.guestSearchInput.addEventListener('input', (e) => {
    state.guestSearch = e.target.value;
    renderGuestsTable();
  });

  // Фильтр по статусам номеров
  els.roomStatusTiles.forEach(tile => {
    tile.addEventListener('click', () => {
      const filter = tile.dataset.statusFilter;
      state.activeRoomStatusFilter = state.activeRoomStatusFilter === filter ? null : filter;
      renderGantt();
      renderRoomStatusFilterState();
      if (state.activeRoomStatusFilter) {
        showToast(`Фильтр по номерам: ${tile.querySelector('.tile-label').textContent}`);
      }
    });
  });

  // Кнопки открытия модальных окон
  document.getElementById('btnAllBookings').addEventListener('click', showAllBookingsModal);
  document.getElementById('btnManageRooms').addEventListener('click', showManageRoomsModal);
  document.getElementById('btnSwitchHotel').addEventListener('click', showSwitchHotelModal);
  document.getElementById('mobileAddBookingBtn').addEventListener('click', () => openBookingModal());

  // Форма бронирования
  els.bookingForm.addEventListener('submit', handleBookingSubmit);
  els.btnCloseBookingModal.addEventListener('click', closeBookingModal);
  els.btnCancelBooking.addEventListener('click', closeBookingModal);
  els.bookingModalBackdrop.addEventListener('click', (e) => {
    if (e.target === els.bookingModalBackdrop) closeBookingModal();
  });

  // Инфо-модалка
  els.btnCloseInfoModal.addEventListener('click', closeInfoModal);
  els.infoModalBackdrop.addEventListener('click', (e) => {
    if (e.target === els.infoModalBackdrop) closeInfoModal();
  });

  // Уведомления
  document.getElementById('btnNotifications').addEventListener('click', () => {
    showToast('3 новых события: бронь №1042, подтверждение оплаты №1043, отзыв 5★');
  });

  document.getElementById('userProfileBtn').addEventListener('click', () => {
    showToast('Профиль: Иван Петров (Управляющий)');
  });

  // Правая панель описания элементов
  const btnToggleHelp = document.getElementById('btnToggleHelp');
  const btnCloseHelp = document.getElementById('btnCloseHelp');
  btnToggleHelp.addEventListener('click', () => {
    els.appShell.classList.toggle('help-collapsed');
    els.appShell.classList.toggle('show-help-mobile');
  });
  btnCloseHelp.addEventListener('click', () => {
    els.appShell.classList.add('help-collapsed');
    els.appShell.classList.remove('show-help-mobile');
  });

  // KPI карточки — клик для быстрого перехода/подсказки
  document.querySelectorAll('.kpi-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.kpi-card').forEach(c => c.classList.remove('active-filter'));
      card.classList.add('active-filter');
      const kpi = card.dataset.kpi;
      if (kpi === 'occupancy') document.getElementById('sectionOccupancy').scrollIntoView({ behavior: 'smooth' });
      if (kpi === 'revenue') document.getElementById('sectionRevenue').scrollIntoView({ behavior: 'smooth' });
      if (kpi === 'checkins') document.getElementById('sectionBookings').scrollIntoView({ behavior: 'smooth' });
      if (kpi === 'rating') showToast('Средний рейтинг отеля: 4.8 (124 отзыва)');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadSavedStateIfExists();
  initEventListeners();
  renderAll();
});