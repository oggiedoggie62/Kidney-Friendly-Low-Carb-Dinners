const COLORS = [
  '#4a90d9', '#e67e22', '#27ae60', '#8e44ad', '#e74c3c',
  '#16a085', '#d35400', '#2980b9', '#c0392b', '#1abc9c',
];

function initials(title) {
  return title.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

export default function RecipeGrid({ recipes, favorites, onSelect, onToggleFavorite }) {
  if (!recipes.length) return <p className="empty">No recipes found.</p>;
  return (
    <div className="grid">
      {recipes.map((r, i) => (
        <div key={i} className="card" onClick={() => onSelect(r)}>
          <div className="card-avatar" style={{ background: COLORS[i % COLORS.length] }}>
            {initials(r.title)}
          </div>
          <div className="card-body">
            <h3>{r.title}</h3>
            <div className="card-meta">
              {r.netCarbs && <span className="badge">🥦 {r.netCarbs} carbs</span>}
              {r.protein && <span className="badge">💪 {r.protein} protein</span>}
              {r.servings && <span className="badge">🍽 {r.servings}</span>}
            </div>
            <p className="card-ingredients">
              {r.ingredients.slice(0, 3).join(', ')}{r.ingredients.length > 3 ? '…' : ''}
            </p>
          </div>
          <button
            className={`fav-btn ${favorites.has(r.title) ? 'fav-on' : ''}`}
            onClick={e => { e.stopPropagation(); onToggleFavorite(r.title); }}
            title={favorites.has(r.title) ? 'Remove from favorites' : 'Add to favorites'}
          >
            {favorites.has(r.title) ? '★' : '☆'}
          </button>
        </div>
      ))}
    </div>
  );
}
