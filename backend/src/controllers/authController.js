import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { dbQuery } from '../config/database.js';
import { JWT_SECRET } from '../middleware/authMiddleware.js';

export const register = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  // Password validation: minimum 8 characters
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long' });
  }

  try {
    // Check if user already exists
    const existingUser = await dbQuery.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const userId = crypto.randomUUID();

    // Insert user
    await dbQuery.run(
      'INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)',
      [userId, email, passwordHash]
    );

    // Create default categories for user (Work, Personal, Studies)
    const defaultCategories = [
      { id: crypto.randomUUID(), name: 'Trabalho', color: '#3b82f6' },
      { id: crypto.randomUUID(), name: 'Pessoal', color: '#10b981' },
      { id: crypto.randomUUID(), name: 'Estudos', color: '#f59e0b' }
    ];

    for (const cat of defaultCategories) {
      await dbQuery.run(
        'INSERT INTO categories (id, name, color, user_id) VALUES (?, ?, ?, ?)',
        [cat.id, cat.name, cat.color, userId]
      );
    }

    // Generate token
    const token = jwt.sign({ id: userId, email }, JWT_SECRET, {
      expiresIn: '24h',
      algorithm: 'HS256'
    });

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: userId, email }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    // Find user
    const user = await dbQuery.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: '24h',
      algorithm: 'HS256'
    });

    res.json({
      token,
      user: { id: user.id, email: user.email }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
