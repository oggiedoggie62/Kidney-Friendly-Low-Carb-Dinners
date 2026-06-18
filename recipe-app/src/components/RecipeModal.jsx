import { useEffect } from 'react';

export default function RecipeModal({ recipe, isFavorite, onToggleFavorite, onClose }) {
  useEffect(() => {
    const handler = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-title-row">
          <h2>{recipe.title}</h2>
          <button
            className={`fav-btn fav-btn-lg ${isFavorite ? 'fav-on' : ''}`}
            onClick={onToggleFavorite}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            {isFavorite ? '★' : '☆'}
          </button>
        </div>
        <div className="modal-meta">
          {recipe.servings && <span className="badge">🍽 Servings: {recipe.servings}</span>}
          {recipe.netCarbs && <span className="badge">🥦 Net carbs: {recipe.netCarbs}</span>}
          {recipe.protein && <span className="badge">💪 Protein: {recipe.protein}</span>}
        </div>

        <h4>Ingredients</h4>
        <ul className="ingredient-list">
          {recipe.ingredients.map((ing, i) => <li key={i}>{ing}</li>)}
        </ul>

        <h4>Instructions</h4>
        <ol className="instruction-list">
          {recipe.instructions.map((step, i) => <li key={i}>{step}</li>)}
        </ol>
      </div>
    </div>
  );
}
