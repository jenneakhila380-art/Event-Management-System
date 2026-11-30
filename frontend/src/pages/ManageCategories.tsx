import { useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

const DEFAULT_CATEGORIES = [
  { id: 1, name: 'Technology', icon: 'terminal', count: 2 },
  { id: 2, name: 'Music', icon: 'graphic_eq', count: 1 },
  { id: 3, name: 'Education', icon: 'school', count: 1 },
  { id: 4, name: 'Arts & Culture', icon: 'palette', count: 1 },
  { id: 5, name: 'Business & Startups', icon: 'trending_up', count: 1 },
];

function ManageCategories() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [newCatName, setNewCatName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setCategories([
      ...categories,
      { id: Date.now(), name: newCatName.trim(), icon: 'category', count: 0 },
    ]);
    setNewCatName('');
  };

  const handleDelete = (id: number) => {
    setCategories(categories.filter((c) => c.id !== id));
  };

  return (
    <div className="admin-container">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-header">
          <h1>Manage Categories</h1>
          <p>Organize event categories and genres across Eventify.</p>
        </div>

        <form onSubmit={handleAdd} style={{ display: 'flex', gap: '10px', marginTop: '20px', maxWidth: '500px' }}>
          <input
            type="text"
            placeholder="Category Name (e.g. Sports & Fitness)"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', background: '#080b18', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
            required
          />
          <button type="submit" className="add-event-btn" style={{ padding: '10px 18px' }}>
            + Add Category
          </button>
        </form>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px', marginTop: '30px' }}>
          {categories.map((c) => (
            <div key={c.id} style={{ background: '#111629', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#c084fc' }}>{c.icon}</span>
                <div>
                  <h3 style={{ fontSize: '15px', color: '#f8fafc', fontWeight: 600 }}>{c.name}</h3>
                  <span style={{ color: '#9ca3af', fontSize: '12px' }}>{c.count} Active Events</span>
                </div>
              </div>
              <button
                onClick={() => handleDelete(c.id)}
                style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                title="Delete Category"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default ManageCategories;
