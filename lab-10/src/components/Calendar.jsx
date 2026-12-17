const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const STATUS_LABELS = {
  planned: 'Запланировано',
  reading: 'Чтение',
  done: 'Завершено',
};

function Calendar({ sessions, selectedDate, onSelectDate }) {
  const year = 2026;
  const month = 9; // Октябрь — 9-й индекс

  const firstDay = new Date(year, month, 1).getDay();
  const offset = (firstDay + 6) % 7; // неделя начинается с понедельника

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const dateKey = (day) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(
      2,
      '0'
    )}`;

  const selectedSessions = sessions.filter(
    (session) => session.date === selectedDate
  );

  return (
    <div className="calendar-card">
      <div className="calendar-head">
        <h2>Календарь чтения</h2>
        <span>Октябрь 2026</span>
      </div>

      <div className="calendar-weekdays">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="calendar-grid">
        {cells.map((day, index) => {
          if (!day) {
            return (
              <div
                key={`empty-${index}`}
                className="calendar-empty"
                aria-hidden="true"
              />
            );
          }

          const key = dateKey(day);
          const daySessions = sessions.filter(
            (session) => session.date === key
          );

          return (
            <button
              key={key}
              type="button"
              className={`calendar-day ${
                selectedDate === key ? 'selected' : ''
              }`}
              onClick={() => onSelectDate(key)}
            >
              <span>{day}</span>

              <div className="dots">
                {daySessions.map((session) => (
                  <i
                    key={session.id}
                    className={`dot ${session.status}`}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>

      <div className="calendar-legend">
        <span>
          <i className="dot planned" />
          Запланировано
        </span>
        <span>
          <i className="dot reading" />
          Чтение
        </span>
        <span>
          <i className="dot done" />
          Завершено
        </span>
      </div>

      <div className="calendar-sessions">
        <h3>Сеансы на {selectedDate}</h3>

        {selectedSessions.length > 0 ? (
          selectedSessions.map((session) => (
            <div
              key={session.id}
              className={`session ${session.status}`}
            >
              <span>{session.title}</span>
              <em>{STATUS_LABELS[session.status]}</em>
            </div>
          ))
        ) : (
          <p className="muted">На эту дату сеансов нет</p>
        )}
      </div>
    </div>
  );
}

export default Calendar;