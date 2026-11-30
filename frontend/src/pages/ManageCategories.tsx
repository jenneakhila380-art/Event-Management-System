import { useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

const DEFAULT_CATEGORIES = [
  { id: 1, name: 'Technology', icon: '💻', count: 2 },
  { id: 2, name: 'Music', icon: '🎵', count: 1 },
  { id: 3, name: 'Education', icon: '🎓', count: 1 },
  { id: 4, name: 'Arts', icon: '🎨', count: 1 },
  { id: 5, name: 'Business', icon: '💼', count: 1 },
];

function ManageCategories() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('✨');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setCategories([
      ...categories,
      { id: Date.now(), name: newCatName.trim(), icon: newCatIcon || '✨', count: 0 }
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
            placeholder="Category Name (e.g. Sports)"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', background: '#080b18', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
            required
          />
          <input
            type="text"
            placeholder="Emoji"
            value={newCatIcon}
            onChange={(e) => setNewCatIcon(e.target.value)}
            style={{ width: '70px', padding: '10px', textAlign: 'center', borderRadius: '8px', background: '#080b18', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
          />
          <button type="submit" className="add-event-btn" style={{ padding: '10px 18px' }}>
            + Add
          </button>
        </form>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', marginTop: '30px' }}>
          {categories.map((c) => (
            <div key={c.id} style={{ background: '#111629', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '26px' }}>{c.icon}</span>
                <h3 style={{ marginTop: '8px', fontSize: '16px' }}>{c.name}</h3>
                <span style={{ color: '#9ca3af', fontSize: '13px' }}>{c.count} Events</span>
              </div>
              <button
                onClick={() => handleDelete(c.id)}
                style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '16px' }}
                title="Delete Category"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default ManageCategories;
