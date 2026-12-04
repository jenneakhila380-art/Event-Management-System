import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/admin.css';
import { API_BASE_URL } from '../config/env';

interface Category {
  id: number;
  name: string;
  description: string;
  icon: string;
  count: number;
}

const ManageCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('category');
  const [editId, setEditId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/categories`);
      if (!response.ok) throw new Error('Failed to load categories');
      const data = await response.json();
      setCategories(Array.isArray(data.categories) ? data.categories : []);
    } catch (error) {
      console.error('Error loading categories:', error);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const resetForm = () => {
    setName('');
    setDescription('');
    setIcon('category');
    setEditId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert('Please enter a category name.');
      return;
    }

    const token = getAuthToken();

    try {
      if (editId !== null) {
        const response = await fetch(`${API_BASE_URL}/api/categories/${editId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            name: name.trim(),
            description: description.trim(),
            icon: icon.trim() || 'category',
          }),
        });
        const data = await response.json();
        if (!response.ok) {
          alert(data.error || 'Unable to update category.');
          return;
        }
        setCategories((prev) =>
          prev.map((c) => (c.id === editId ? data.category : c))
        );
      } else {
        const response = await fetch(`${API_BASE_URL}/api/categories`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            name: name.trim(),
            description: description.trim(),
            icon: icon.trim() || 'category',
          }),
        });
        const data = await response.json();
        if (!response.ok) {
          alert(data.error || 'Unable to add category.');
          return;
        }
        setCategories((prev) => [...prev, data.category]);
      }

      resetForm();
    } catch {
      alert('Unable to reach server. Make sure you are signed in as Admin.');
    }
  };

  const handleEdit = (category: Category) => {
    setName(category.name);
    setDescription(category.description || '');
    setIcon(category.icon || 'category');
    setEditId(category.id);
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm('Are you sure you want to delete this category?');
    if (!confirmed) return;

    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/api/categories/${id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) {
        const data = await response.json();
        alert(data.error || 'Unable to delete category.');
        return;
      }

      setCategories((prev) => prev.filter((c) => c.id !== id));
      if (editId === id) resetForm();
    } catch {
      alert('Unable to reach server.');
    }
  };

  return (
    <div className="admin-container">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-header">
          <h1>Manage Categories</h1>
          <p>Organize, create, and refine event categories across the platform.</p>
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
              placeholder="Material Icon name (e.g. terminal, school, palette)"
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

          {loading ? (
            <p style={{ color: '#9ca3af', marginTop: '12px' }}>Loading categories...</p>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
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
                    border: '1px solid rgba(255,255,255,0.06)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <span className="material-symbols-outlined" style={{ fontSize: '28px', color: '#c084fc' }}>
                      {category.icon || 'category'}
                    </span>
                    <h3 style={{ marginTop: '8px', fontSize: '16px', color: '#f8fafc' }}>
                      {category.name}
                    </h3>
                    <p style={{ color: '#9ca3af', fontSize: '13px', marginTop: '4px' }}>
                      {category.description || 'No description'}
                    </p>
                    <p style={{ color: '#9ca3af', fontSize: '12px', marginTop: '8px' }}>
                      {category.count} Active Events
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                    <button
                      className="category-edit-btn"
                      onClick={() => handleEdit(category)}
                      style={{ flex: 1, padding: '8px', borderRadius: '6px', cursor: 'pointer' }}
                    >
                      Edit
                    </button>

                    <button
                      className="category-delete-btn"
                      onClick={() => handleDelete(category.id)}
                      style={{ flex: 1, padding: '8px', borderRadius: '6px', cursor: 'pointer' }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ManageCategories;
