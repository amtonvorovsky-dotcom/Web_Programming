const NAV_ITEMS = [
  { label: 'Главная', icon: '🏠' },
  { label: 'Моя книга', icon: '📖' },
  { label: 'Поиск книг', icon: '🔍' },
  { label: 'Избранное', icon: '♡' },
  { label: 'Цели чтения', icon: '🎯' },
  { label: 'Календарь', icon: '📅' },
  { label: 'Цитаты', icon: '❝' },
  { label: 'Статистика', icon: '📊' },
  { label: 'Заметки', icon: '📝' },
  { label: 'Сообщество', icon: '👥' },
];

function Sidebar({ activeSection, onSelect }) {
  return (
    <aside className="sidebar">
      <div className="logo">
        <span>📚</span>
        <div>
          <strong>BookTracker</strong>
          <small>Твоя личная библиотека</small>
        </div>
      </div>

      <nav>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.label}
            type="button"
            className={`nav-item ${activeSection === item.label ? 'active' : ''}`}
            onClick={() => onSelect(item.label)}
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="user-card">
        <span>👩</span>
        <div>
          <strong>Анна Ковалёва</strong>
          <small>Читатель</small>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;