const GENRE_THEME = {
  Фантастика: 'space',
  Детективы: 'detective',
  Классика: 'classic',
  Саморазвитие: 'atomic',
  Бизнес: 'business',
  Романы: 'romance',
};

const THEME_MOTIF = {
  dune: '🏜️',
  '1984': '👁️',
  atomic: '⚡',
  orient: '🚂',
  prince: '🌟',
  war: '📜',
  rich: '💼',
  pride: '🌹',
  space: '🚀',
  detective: '🔍',
  classic: '📖',
  business: '📈',
  romance: '💌',
};

function statusClass(status) {
  if (status === 'Читаю') return 'reading';
  if (status === 'Прочитано') return 'done';
  return 'planned';
}

function BookCover({ book, small = false }) {
  if (book.coverUrl) {
    return (
      <div className={`book-cover image-cover ${small ? 'small' : ''}`}>
        <img src={book.coverUrl} alt={`Обложка «${book.title}»`} />
      </div>
    );
  }

  const theme =
    book.coverTheme || GENRE_THEME[book.genre] || 'classic';
  const motif = book.coverEmoji || THEME_MOTIF[theme] || '📘';

  return (
    <div
      className={`book-cover cover-${theme} ${small ? 'small' : ''}`}
    >
      <span className="cover-motif" aria-hidden="true">
        {motif}
      </span>

      {!small && (
        <div className="cover-caption">
          <strong>{book.title}</strong>
          <span>{book.author}</span>
        </div>
      )}
    </div>
  );
}

function BookCard({ book }) {
  return (
    <article className="book-card">
      <BookCover book={book} />

      <div className="book-info">
        <h3>{book.title}</h3>
        <p>{book.author}</p>

        <div className="meta">
          <span className="rating">★ {book.rating}</span>
          <span>{book.pages} стр.</span>
        </div>

        <span className={`status ${statusClass(book.status)}`}>
          {book.status}
        </span>

        {book.progress > 0 && (
          <div className="progress">
            <div style={{ width: `${book.progress}%` }} />
          </div>
        )}

        <p className="desc">{book.description}</p>
      </div>
    </article>
  );
}

export { BookCover };
export default BookCard;