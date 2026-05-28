import crypto from 'crypto';
import { dbQuery } from '../config/database.js';

export const getTags = async (req, res) => {
  try {
    const tags = await dbQuery.all(
      'SELECT * FROM tags WHERE user_id = ?',
      [req.user.id]
    );
    res.json(tags);
  } catch (error) {
    console.error('Error fetching tags:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createTag = async (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Tag name is required' });
  }

  const cleanName = name.trim().toLowerCase();

  try {
    // Check if tag already exists for user
    const existingTag = await dbQuery.get(
      'SELECT * FROM tags WHERE name = ? AND user_id = ?',
      [cleanName, req.user.id]
    );

    if (existingTag) {
      return res.status(200).json(existingTag); // Return existing instead of duplicate error
    }

    const tagId = crypto.randomUUID();
    await dbQuery.run(
      'INSERT INTO tags (id, name, user_id) VALUES (?, ?, ?)',
      [tagId, cleanName, req.user.id]
    );
    res.status(201).json({ id: tagId, name: cleanName });
  } catch (error) {
    console.error('Error creating tag:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteTag = async (req, res) => {
  const { id } = req.params;

  try {
    const tag = await dbQuery.get(
      'SELECT * FROM tags WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (!tag) {
      return res.status(404).json({ error: 'Tag not found or access denied' });
    }

    await dbQuery.run('DELETE FROM tags WHERE id = ?', [id]);
    res.json({ message: 'Tag deleted successfully' });
  } catch (error) {
    console.error('Error deleting tag:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
