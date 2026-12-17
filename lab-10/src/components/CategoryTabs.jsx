function CategoryTabs({ categories, activeCategory, onSelect }) {
  return (
    <div className="category-tabs">
      {categories.map((category) => (
        <button
          key={category.name}
          type="button"
          className={activeCategory === category.name ? 'active' : ''}
          onClick={() => onSelect(category.name)}
        >
          {category.name}
          <span>{category.count}</span>
        </button>
      ))}
    </div>
  );
}

export default CategoryTabs;