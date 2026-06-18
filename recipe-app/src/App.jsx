import { useState, useEffect } from 'react';
import RecipeGrid from './components/RecipeGrid';
import RecipeModal from './components/RecipeModal';
import AddRecipeModal from './components/AddRecipeModal';
import './App.css';

export default function App() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('favorites') || '[]')); }
    catch { return new Set(); }
  });
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify([...favorites]));
  }, [favorites]);

  const toggleFavorite = (title) => {
    setFavorites(prev => {
      const next = new Set(prev);
      next.has(title) ? next.delete(title) : next.add(title);
      return next;
    });
  };

  const fetchRecipes = async () => {
    setLoading(true);
    const res = await fetch('/api/recipes');
    const data = await res.json();
    setRecipes(data);
    setLoading(false);
  };

  useEffect(() => { fetchRecipes(); }, []);

  const filtered = recipes.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.ingredients.some(i => i.toLowerCase().includes(search.toLowerCase()));
    const matchesFav = !favoritesOnly || favorites.has(r.title);
    return matchesSearch && matchesFav;
  });

  return (
    <div className="app">
      <header>
        <div className="header-top">
          <div>
            <h1>Kidney-Friendly Low-Carb Dinners</h1>
            <p className="subtitle">Diabetes + kidney friendly · moderate protein · low carb</p>
          </div>
          <div className="header-actions">
            <button className="btn btn-secondary" onClick={() => setDark(d => !d)} title="Toggle dark mode">
              {dark ? '☀️' : '🌙'}
            </button>
            <button className="btn btn-secondary" onClick={fetchRecipes}>↺ Refresh</button>
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Recipe</button>
          </div>
        </div>
        <div className="search-row">
          <input
            className="search"
            placeholder="Search recipes or ingredients…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button
            className={`btn btn-fav-filter ${favoritesOnly ? 'active' : ''}`}
            onClick={() => setFavoritesOnly(f => !f)}
            title="Show favorites only"
          >
            {favoritesOnly ? '★' : '☆'} Favorites
          </button>
        </div>
      </header>

      <main>
        {loading ? (
          <div className="loading">Loading recipes…</div>
        ) : (
          <>
            <p className="count">{filtered.length} recipe{filtered.length !== 1 ? 's' : ''}</p>
            <RecipeGrid recipes={filtered} favorites={favorites} onSelect={setSelected} onToggleFavorite={toggleFavorite} />
          </>
        )}
      </main>

      {selected && (
        <RecipeModal
          recipe={selected}
          isFavorite={favorites.has(selected.title)}
          onToggleFavorite={() => toggleFavorite(selected.title)}
          onClose={() => setSelected(null)}
        />
      )}
      {showAdd && <AddRecipeModal onClose={() => setShowAdd(false)} onSaved={fetchRecipes} />}
    </div>
  );
}
