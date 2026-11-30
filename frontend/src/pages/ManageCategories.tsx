import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import '../styles/admin.css';

interface Category {
  id: number;
  name: string;
  description: string;
}

const defaultCategories: Category[] = [
  { id: 1, name: 'Technology', description: 'Tech events and conferences' },
  { id: 2, name: 'Music', description: 'Music shows and concerts' },
  { id: 3, name: 'Education', description: 'Workshops and learning events' },
  { id: 4, name: 'Arts', description: 'Art and cultural events' },
  { id: 5, name: 'Business', description: 'Business and networking events' }
];

const ManageCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editId, setEditId] = useState<number | null>(null);

  useEffect(() => {
  try {
    const saved = localStorage.getItem('eventCategories');

    if (saved) {
      const parsed = JSON.parse(saved);
      setCategories(Array.isArray(parsed) ? parsed : defaultCategories);
    } else {
      setCategories(defaultCategories);
      localStorage.setItem(
        'eventCategories',
        JSON.stringify(defaultCategories)
      );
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
          ? { ...category, name: name.trim(), description: description.trim() }
          : category
      );

      saveCategories(updated);
    } else {
      const newCategory: Category = {
  id: categories.length > 0
    ? Math.max(...categories.map((category) => category.id)) + 1
    : 1,
  name: name.trim(),
  description: description.trim()
};

      saveCategories([...categories, newCategory]);
    }

    setName('');
    setDescription('');
    setEditId(null);
  };

  const handleEdit = (category: Category) => {
    setName(category.name);
    setDescription(category.description);
    setEditId(category.id);
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      saveCategories(categories.filter((category) => category.id !== id));

      if (editId === id) {
        setName('');
        setDescription('');
        setEditId(null);
      }
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-dashboard">
        <h1>Manage Categories</h1>
        <p>Create and manage event categories.</p>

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
            />

            <input
              type="text"
              placeholder="Enter category description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <button type="submit">
              {editId !== null ? 'Update Category' : 'Add Category'}
            </button>

            {editId !== null && (
              <button
                type="button"
                className="category-cancel-btn"
                onClick={() => {
                  setEditId(null);
                  setName('');
                  setDescription('');
                }}
              >
                Cancel
              </button>
            )}
          </form>
        </div>

        <div className="category-list-card">
          <h2>All Categories</h2>

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Category Name</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>{category.id}</td>
                  <td>{category.name}</td>
                  <td>{category.description || 'No description'}</td>
                  <td>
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default ManageCategories;