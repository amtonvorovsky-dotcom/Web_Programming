function SearchBar({
  query,
  onQueryChange,
  genre,
  onGenreChange,
  genres,
}) {
  return (
    <div className="search-bar">
      <input
        type="search"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Поиск книг по названию, автору или ключевым словам..."
      />

      <select value={genre} onChange={(e) => onGenreChange(e.target.value)}>
        <option value="Все">Все жанры</option>
        {genres.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </div>
  );
}

export default SearchBar;