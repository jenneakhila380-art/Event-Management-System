import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

interface Category {
  id: number;
  name: string;
  description: string;
  icon: string;
  count: number;
}

const defaultCategories: Category[] = [
  { id: 1, name: 'Technology', description: 'Tech events and conferences', icon: '💻', count: 2 },
  { id: 2, name: 'Music', description: 'Music shows and concerts', icon: '🎵', count: 1 },
  { id: 3, name: 'Education', description: 'Workshops and learning events', icon: '🎓', count: 1 },
  { id: 4, name: 'Arts', description: 'Art and cultural events', icon: '🎨', count: 1 },
  { id: 5, name: 'Business', description: 'Business and networking events', icon: '💼', count: 1 }
];

const ManageCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('✨');
  const [editId, setEditId] = useState<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('eventCategories');

      if (saved) {
        const parsed = JSON.parse(saved);
        setCategories(Array.isArray(parsed) ? parsed : defaultCategories);
      } else {
        setCategories(defaultCategories);
        localStorage.setItem('eventCategories', JSON.stringify(defaultCategories));
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      setCategories(defaultCategories);
    }
  }, []);

  const saveCategories = (updated: Category[]) => {
    setCategories(updated);
    localStorage.setItem('eventCategories', JSON.stringify(updated));
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setIcon('✨');
    setEditId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert('Please enter a category name.');
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.name.toLowerCase() === name.trim().toLowerCase() &&
        category.id !== editId
    );

    if (duplicate) {
      alert('This category already exists.');
      return;
    }

    if (editId !== null) {
      const updated = categories.map((category) =>
        category.id === editId
          ? {
              ...category,
              name: name.trim(),
              description: description.trim(),
              icon: icon.trim() || '✨'
            }
          : category
      );

      saveCategories(updated);
    } else {
      const newCategory: Category = {
        id: categories.length > 0
          ? Math.max(...categories.map((category) => category.id)) + 1
          : 1,
        name: name.trim(),
        description: description.trim(),
        icon: icon.trim() || '✨',
        count: 0
      };

      saveCategories([...categories, newCategory]);
    }

    resetForm();
  };

  const handleEdit = (category: Category) => {
    setName(category.name);
    setDescription(category.description || '');
    setIcon(category.icon || '✨');
    setEditId(category.id);
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      saveCategories(categories.filter((category) => category.id !== id));

      if (editId === id) {
        resetForm();
      }
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-header">
          <h1>Manage Categories</h1>
          <p>Create and manage Eventify event categories.</p>
        </div>

        <div className="category-stat-card">
          <h3>Total Categories</h3>
          <p>{categories.length}</p>
        </div>

        <div className="category-form-card">
          <h2>{editId !== null ? 'Edit Category' : 'Add New Category'}</h2>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Enter category name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Enter category description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <input
              type="text"
              placeholder="Enter emoji (e.g. 🎉)"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
            />

            <button type="submit">
              {editId !== null ? 'Update Category' : 'Add Category'}
            </button>

            {editId !== null && (
              <button type="button" className="category-cancel-btn" onClick={resetForm}>
                Cancel
              </button>
            )}
          </form>
        </div>

        <div className="category-list-card">
          <h2>All Categories</h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '16px',
            marginTop: '20px'
          }}>
            {categories.map((category) => (
              <div
                key={category.id}
                style={{
                  background: '#111629',
                  padding: '20px',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.06)'
                }}
              >
                <span style={{ fontSize: '26px' }}>{category.icon}</span>
                <h3 style={{ marginTop: '8px', fontSize: '16px' }}>
                  {category.name}
                </h3>
                <p style={{ color: '#9ca3af', fontSize: '13px' }}>
                  {category.description || 'No description'}
                </p>
                <p style={{ color: '#9ca3af', fontSize: '13px' }}>
                  {category.count} Events
                </p>

                <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                  <button
                    className="category-edit-btn"
                    onClick={() => handleEdit(category)}
                  >
                    Edit
                  </button>

                  <button
                    className="category-delete-btn"
                    onClick={() => handleDelete(category.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ManageCategories;