import crypto from 'crypto';
import { dbQuery } from '../config/database.js';

export const getCategories = async (req, res) => {
  try {
    const categories = await dbQuery.all(
      'SELECT * FROM categories WHERE user_id = ?',
      [req.user.id]
    );
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createCategory = async (req, res) => {
  const { name, color } = req.body;
  
  if (!name || !color) {
    return res.status(400).json({ error: 'Name and color are required' });
  }

  try {
    const categoryId = crypto.randomUUID();
    await dbQuery.run(
      'INSERT INTO categories (id, name, color, user_id) VALUES (?, ?, ?, ?)',
      [categoryId, name, color, req.user.id]
    );
    res.status(201).json({ id: categoryId, name, color });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteCategory = async (req, res) => {
  const { id } = req.params;

  try {
    // Verify ownership
    const category = await dbQuery.get(
      'SELECT * FROM categories WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (!category) {
      return res.status(404).json({ error: 'Category not found or access denied' });
    }

    await dbQuery.run('DELETE FROM categories WHERE id = ?', [id]);
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
