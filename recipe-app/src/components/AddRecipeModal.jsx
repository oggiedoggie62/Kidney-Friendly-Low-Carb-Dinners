import { useState } from 'react';

export default function AddRecipeModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    title: '', servings: '', netCarbs: '', protein: '',
    ingredients: '', instructions: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          servings: form.servings,
          netCarbs: form.netCarbs,
          protein: form.protein,
          ingredients: form.ingredients.split('\n').map(s => s.trim()).filter(Boolean),
          instructions: form.instructions.split('\n').map(s => s.trim()).filter(Boolean),
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || 'Failed to save');
      } else {
        await onSaved();
        onClose();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal modal-form" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <h2>Add Recipe Manually</h2>
        <form onSubmit={handleSubmit}>
          <label>Recipe Name *
            <input required value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Garlic Butter Shrimp" />
          </label>
          <div className="form-row">
            <label>Servings
              <input value={form.servings} onChange={e => set('servings', e.target.value)} placeholder="e.g. 4" />
            </label>
            <label>Net Carbs
              <input value={form.netCarbs} onChange={e => set('netCarbs', e.target.value)} placeholder="e.g. ~8g" />
            </label>
            <label>Protein
              <input value={form.protein} onChange={e => set('protein', e.target.value)} placeholder="e.g. ~24g" />
            </label>
          </div>
          <label>Ingredients * <span className="hint">(one per line)</span>
            <textarea required rows={6} value={form.ingredients} onChange={e => set('ingredients', e.target.value)}
              placeholder={"1 lb chicken breast\n2 tbsp olive oil\n3 garlic cloves, minced"} />
          </label>
          <label>Instructions * <span className="hint">(one step per line)</span>
            <textarea required rows={6} value={form.instructions} onChange={e => set('instructions', e.target.value)}
              placeholder={"Preheat oven to 400°F.\nSeason chicken and place on sheet pan.\nBake 20–25 minutes."} />
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="form-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save Recipe'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
