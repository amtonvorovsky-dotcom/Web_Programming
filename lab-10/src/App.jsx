import { useEffect, useMemo, useState } from 'react';

import Sidebar from './components/Sidebar';
import SearchBar from './components/SearchBar';
import CategoryTabs from './components/CategoryTabs';
import AddBookButton from './components/AddBookButton';
import Calendar from './components/Calendar';
import BookCard from './components/BookCard';

const GENRES = [
  'Фантастика',
  'Детективы',
  'Классика',
  'Саморазвитие',
  'Бизнес',
  'Романы',
];

const INITIAL_BOOKS = [
  {
    id: 1,
    title: 'Дюна',
    author: 'Фрэнк Герберт',
    genre: 'Фантастика',
    pages: 688,
    status: 'Читаю',
    rating: 4.8,
    coverTheme: 'dune',
    progress: 45,
    description: 'Эпическая история о пустынной планете Арракис.',
  },
  {
    id: 2,
    title: '1984',
    author: 'Джордж Оруэлл',
    genre: 'Фантастика',
    pages: 328,
    status: 'Запланировано',
    rating: 4.9,
    coverTheme: '1984',
    progress: 0,
    description: 'Антиутопия о тотальном контроле и свободе личности.',
  },
  {
    id: 3,
    title: 'Атомные привычки',
    author: 'Джеймс Клир',
    genre: 'Саморазвитие',
    pages: 320,
    status: 'Читаю',
    rating: 4.8,
    coverTheme: 'atomic',
    progress: 65,
    description: 'Практическое руководство по формированию привычек.',
  },
  {
    id: 4,
    title: 'Убийство в Восточном экспрессе',
    author: 'Агата Кристи',
    genre: 'Детективы',
    pages: 256,
    status: 'Прочитано',
    rating: 4.7,
    coverTheme: 'orient',
    progress: 100,
    description: 'Классический детектив Эркюля Пуаро в заснеженном поезде.',
  },
  {
    id: 5,
    title: 'Маленький принц',
    author: 'Антуан де Сент-Экзюпери',
    genre: 'Классика',
    pages: 96,
    status: 'Прочитано',
    rating: 4.9,
    coverTheme: 'prince',
    progress: 100,
    description: 'Философская сказка о дружбе и ответственности.',
  },
  {
    id: 6,
    title: 'Война и мир',
    author: 'Лев Толстой',
    genre: 'Классика',
    pages: 1225,
    status: 'Запланировано',
    rating: 4.6,
    coverTheme: 'war',
    progress: 0,
    description: 'Роман-эпопея о жизни русского общества.',
  },
  {
    id: 7,
    title: 'Богатый папа, бедный папа',
    author: 'Роберт Кийосаки',
    genre: 'Бизнес',
    pages: 336,
    status: 'Читаю',
    rating: 4.4,
    coverTheme: 'rich',
    progress: 30,
    description: 'Книга о финансовой грамотности и мышлении инвестора.',
  },
  {
    id: 8,
    title: 'Гордость и предубеждение',
    author: 'Джейн Остин',
    genre: 'Романы',
    pages: 432,
    status: 'Прочитано',
    rating: 4.7,
    coverTheme: 'pride',
    progress: 100,
    description: 'История Элизабет Беннет и мистера Дарси.',
  },
];

const INITIAL_SESSIONS = [
  {
    id: 1,
    date: '2026-10-05',
    title: 'Дюна',
    status: 'planned',
  },
  {
    id: 2,
    date: '2026-10-14',
    title: 'Атомные привычки',
    status: 'reading',
  },
  {
    id: 3,
    date: '2026-10-18',
    title: '1984',
    status: 'done',
  },
  {
    id: 4,
    date: '2026-10-23',
    title: 'Дюна',
    status: 'reading',
  },
  {
    id: 5,
    date: '2026-10-30',
    title: 'Маленький принц',
    status: 'planned',
  },
];

function App() {
  const [books, setBooks] = useState(() => {
    try {
      const saved = localStorage.getItem('booktracker-books');
      return saved ? JSON.parse(saved) : INITIAL_BOOKS;
    } catch {
      return INITIAL_BOOKS;
    }
  });

  const [activeSection, setActiveSection] = useState('Главная');
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('Все');
  const [activeCategory, setActiveCategory] = useState('Все книги');
  const [selectedDate, setSelectedDate] = useState('2026-10-14');

  const [sessions] = useState(INITIAL_SESSIONS);

  // useEffect: сохраняем библиотеку в localStorage
  useEffect(() => {
    localStorage.setItem('booktracker-books', JSON.stringify(books));
  }, [books]);

  const categories = useMemo(
    () => [
      { name: 'Все книги', count: books.length },
      ...GENRES.map((item) => ({
        name: item,
        count: books.filter((book) => book.genre === item).length,
      })),
    ],
    [books]
  );

  const filteredBooks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return books.filter((book) => {
      const byCategory =
        activeCategory === 'Все книги' || book.genre === activeCategory;

      const byGenre = genre === 'Все' || book.genre === genre;

      const byQuery =
        !normalizedQuery ||
        [book.title, book.author, book.description].some((value) =>
          String(value).toLowerCase().includes(normalizedQuery)
        );

      return byCategory && byGenre && byQuery;
    });
  }, [books, activeCategory, genre, query]);

  const readingBooks = books.filter((book) => book.status === 'Читаю');

  const handleAddBook = (newBook) => {
    const book = {
      id: Date.now(),
      rating: 4.5,
      cover: '📘',
      progress:
        newBook.status === 'Прочитано'
          ? 100
          : newBook.status === 'Читаю'
          ? 10
          : 0,
      ...newBook,
      pages: Number(newBook.pages) || 0,
    };

    setBooks((prev) => [book, ...prev]);
    setActiveCategory('Все книги');
    setGenre('Все');
    setQuery('');
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeSection={activeSection}
        onSelect={setActiveSection}
      />

      <main className="main-content">
        <header className="topbar">
          <SearchBar
            query={query}
            onQueryChange={setQuery}
            genre={genre}
            onGenreChange={setGenre}
            genres={GENRES}
          />

          <div className="top-actions">
            <button
              type="button"
              className="icon-btn"
              title="Уведомления"
            >
              🔔
            </button>

            <AddBookButton
              onAddBook={handleAddBook}
              genres={GENRES}
            />

            <div className="user-mini">
              <span>👩</span>
              <div>
                <strong>Анна Ковалёва</strong>
                <small>Читатель</small>
              </div>
            </div>
          </div>
        </header>

        <div className="content-grid">
          <section className="library-section">
            <div className="section-head">
              <div>
                <h1>
                  {activeSection === 'Главная'
                    ? 'Популярные книги'
                    : activeSection}
                </h1>
                <p className="muted">
                  Найдено книг: {filteredBooks.length}
                </p>
              </div>
            </div>

            <div className="stats-row">
              <div className="stat-card">
                <span>📚</span>
                <div>
                  <strong>12</strong>
                  <small>Прочитанных книг</small>
                </div>
              </div>

              <div className="stat-card">
                <span>⏱</span>
                <div>
                  <strong>8 ч 30 мин</strong>
                  <small>Время чтения</small>
                </div>
              </div>

              <div className="stat-card">
                <span>🎯</span>
                <div>
                  <strong>3</strong>
                  <small>Текущих цели</small>
                </div>
              </div>

              <div className="stat-card">
                <span>⭐</span>
                <div>
                  <strong>4.8</strong>
                  <small>Средняя оценка</small>
                </div>
              </div>
            </div>
            

                    

            <CategoryTabs
              categories={categories}
              activeCategory={activeCategory}
              onSelect={setActiveCategory}
            />

            {filteredBooks.length > 0 ? (
              <div className="books-grid">
                {filteredBooks.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h3>Книги не найдены</h3>
                <p>
                  Измените поисковый запрос или выберите другой жанр.
                </p>
              </div>
            )}

            {readingBooks.length > 0 && (
              <section className="continue-section">
                <h2>Продолжить чтение</h2>

                <div className="continue-list">
                  {readingBooks.map((book) => (
                    <div className="continue-card" key={book.id}>
                      <div className="book-cover small">
                        {book.cover}
                      </div>

                      <div>
                        <strong>{book.title}</strong>
                        <p>{book.author}</p>

                        <div className="progress">
                          <div
                            style={{
                              width: `${book.progress}%`,
                            }}
                          />
                        </div>

                        <small>{book.progress}% прочитано</small>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </section>

          <aside className="right-panel">
            <Calendar
              sessions={sessions}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />

            <div className="progress-card">
              <h2>Мой прогресс</h2>

              <div className="progress-ring">
                <span>60%</span>
              </div>

              <ul>
                <li>
                  <span>📚 Прочитано книг</span>
                  <strong>12</strong>
                </li>
                <li>
                  <span>📖 Страниц</span>
                  <strong>3 240</strong>
                </li>
                <li>
                  <span>🔥 Серия дней</span>
                  <strong>7</strong>
                </li>
              </ul>
            </div>

            <div className="goals-card">
              <h2>Мои цели</h2>

              <ul>
                <li>
                  <span>⭐ Прочитать 20 книг</span>
                  <strong>60%</strong>
                  <div className="goal-bar">
                    <div style={{ width: '60%' }} />
                  </div>
                </li>

                <li>
                  <span>⏱ Читать 30 минут в день</span>
                  <strong>70%</strong>
                  <div className="goal-bar">
                    <div style={{ width: '70%' }} />
                  </div>
                </li>

                <li>
                  <span>📝 Вести конспекты</span>
                  <strong>40%</strong>
                  <div className="goal-bar">
                    <div style={{ width: '40%' }} />
                  </div>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default App;