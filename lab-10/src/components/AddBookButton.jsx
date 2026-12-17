import { useState } from 'react';

function AddBookButton({ onAddBook, genres }) {
  const [isOpen, setIsOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    author: '',
    genre: genres[0] || 'Фантастика',
    pages: '',
    status: 'Запланировано',
    description: '',
  });

  const canSubmit = form.title.trim() && form.author.trim();

  const openModal = () => {
    setForm({
      title: '',
      author: '',
      genre: genres[0] || 'Фантастика',
      pages: '',
      status: 'Запланировано',
      description: '',
    });
    setIsOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!canSubmit) return;

    onAddBook({
      ...form,
      title: form.title.trim(),
      author: form.author.trim(),
      pages: Number(form.pages) || 0,
    });

    setIsOpen(false);
  };

  return (
    <>
      <button type="button" className="add-book-btn" onClick={openModal}>
        ＋ Добавить книгу
      </button>

      {isOpen && (
        <div className="modal-backdrop" onClick={() => setIsOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Добавить новую книгу</h2>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <label>
                  Название
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Например, Дюна"
                    required
                  />
                </label>

                <label>
                  Автор
                  <input
                    name="author"
                    value={form.author}
                    onChange={handleChange}
                    placeholder="Фрэнк Герберт"
                    required
                  />
                </label>

                <label>
                  Жанр
                  <select
                    name="genre"
                    value={form.genre}
                    onChange={handleChange}
                  >
                    {genres.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Количество страниц
                  <input
                    name="pages"
                    type="number"
                    min="0"
                    value={form.pages}
                    onChange={handleChange}
                    placeholder="688"
                  />
                </label>

                <label>
                  Статус чтения
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="Запланировано">Запланировано</option>
                    <option value="Читаю">Читаю</option>
                    <option value="Прочитано">Прочитано</option>
                  </select>
                </label>

                <label className="full">
                  Краткое описание
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="О чём книга..."
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setIsOpen(false)}
                >
                  Отмена
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={!canSubmit}
                >
                  Добавить книгу
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default AddBookButton;