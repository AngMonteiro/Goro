import crypto from 'crypto';
import { dbQuery } from '../config/database.js';

export const getTasks = async (req, res) => {
  try {
    // Get all tasks with category info
    const tasks = await dbQuery.all(`
      SELECT t.*, c.name as category_name, c.color as category_color 
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ?
      ORDER BY t.created_at DESC
    `, [req.user.id]);

    // For each task, fetch its tags
    for (const task of tasks) {
      const tags = await dbQuery.all(`
        SELECT tg.id, tg.name 
        FROM tags tg
        INNER JOIN task_tags tt ON tg.id = tt.tag_id
        WHERE tt.task_id = ?
      `, [task.id]);
      task.tags = tags;
    }

    res.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createTask = async (req, res) => {
  const { title, description, due_date, priority, category_id, tags } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  try {
    const taskId = crypto.randomUUID();
    const taskPriority = priority || 'medium';

    await dbQuery.run(`
      INSERT INTO tasks (id, title, description, due_date, priority, completed, category_id, user_id)
      VALUES (?, ?, ?, ?, ?, 0, ?, ?)
    `, [
      taskId,
      title,
      description || null,
      due_date || null,
      taskPriority,
      category_id || null,
      req.user.id
    ]);

    // Handle tags if provided (tags is expected to be an array of tag strings)
    if (tags && Array.isArray(tags)) {
      for (const tagName of tags) {
        const cleanTagName = tagName.trim().toLowerCase();
        if (!cleanTagName) continue;

        // Check or create tag
        let tag = await dbQuery.get('SELECT id FROM tags WHERE name = ? AND user_id = ?', [cleanTagName, req.user.id]);
        let tagId;

        if (!tag) {
          tagId = crypto.randomUUID();
          await dbQuery.run('INSERT INTO tags (id, name, user_id) VALUES (?, ?, ?)', [tagId, cleanTagName, req.user.id]);
        } else {
          tagId = tag.id;
        }

        // Connect tag to task
        await dbQuery.run('INSERT OR IGNORE INTO task_tags (task_id, tag_id) VALUES (?, ?)', [taskId, tagId]);
      }
    }

    // Retrieve the created task with its details to return
    const createdTask = await dbQuery.get(`
      SELECT t.*, c.name as category_name, c.color as category_color 
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.id = ?
    `, [taskId]);

    const createdTags = await dbQuery.all(`
      SELECT tg.id, tg.name 
      FROM tags tg
      INNER JOIN task_tags tt ON tg.id = tt.tag_id
      WHERE tt.task_id = ?
    `, [taskId]);
    
    createdTask.tags = createdTags;

    res.status(201).json(createdTask);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, due_date, priority, completed, category_id, tags } = req.body;

  try {
    // Verify ownership
    const task = await dbQuery.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (!task) {
      return res.status(404).json({ error: 'Task not found or access denied' });
    }

    const newTitle = title !== undefined ? title : task.title;
    const newDescription = description !== undefined ? description : task.description;
    const newDueDate = due_date !== undefined ? due_date : task.due_date;
    const newPriority = priority !== undefined ? priority : task.priority;
    const newCompleted = completed !== undefined ? (completed ? 1 : 0) : task.completed;
    const newCategoryId = category_id !== undefined ? category_id : task.category_id;

    await dbQuery.run(`
      UPDATE tasks 
      SET title = ?, description = ?, due_date = ?, priority = ?, completed = ?, category_id = ?
      WHERE id = ? AND user_id = ?
    `, [newTitle, newDescription, newDueDate, newPriority, newCompleted, newCategoryId, id, req.user.id]);

    // Handle tag updates if provided
    if (tags && Array.isArray(tags)) {
      // Remove all current tag connections for this task
      await dbQuery.run('DELETE FROM task_tags WHERE task_id = ?', [id]);

      for (const tagName of tags) {
        const cleanTagName = tagName.trim().toLowerCase();
        if (!cleanTagName) continue;

        // Check/create tag
        let tag = await dbQuery.get('SELECT id FROM tags WHERE name = ? AND user_id = ?', [cleanTagName, req.user.id]);
        let tagId;

        if (!tag) {
          tagId = crypto.randomUUID();
          await dbQuery.run('INSERT INTO tags (id, name, user_id) VALUES (?, ?, ?)', [tagId, cleanTagName, req.user.id]);
        } else {
          tagId = tag.id;
        }

        // Link tag
        await dbQuery.run('INSERT OR IGNORE INTO task_tags (task_id, tag_id) VALUES (?, ?)', [id, tagId]);
      }
    }

    // Get updated details
    const updatedTask = await dbQuery.get(`
      SELECT t.*, c.name as category_name, c.color as category_color 
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.id = ?
    `, [id]);

    const updatedTags = await dbQuery.all(`
      SELECT tg.id, tg.name 
      FROM tags tg
      INNER JOIN task_tags tt ON tg.id = tt.tag_id
      WHERE tt.task_id = ?
    `, [id]);
    
    updatedTask.tags = updatedTags;

    res.json(updatedTask);
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteTask = async (req, res) => {
  const { id } = req.params;

  try {
    const task = await dbQuery.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (!task) {
      return res.status(404).json({ error: 'Task not found or access denied' });
    }

    await dbQuery.run('DELETE FROM tasks WHERE id = ?', [id]);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Total tasks
    const totalCountResult = await dbQuery.get('SELECT COUNT(*) as count FROM tasks WHERE user_id = ?', [userId]);
    const totalTasks = totalCountResult.count;

    // Completed tasks (overall)
    const completedCountResult = await dbQuery.get('SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND completed = 1', [userId]);
    const completedTasks = completedCountResult.count;

    // Completed today (local time based on date comparison)
    // We compare with the date of today (YYYY-MM-DD)
    const todayStr = new Date().toISOString().split('T')[0];
    const completedTodayResult = await dbQuery.get(`
      SELECT COUNT(*) as count 
      FROM tasks 
      WHERE user_id = ? 
      AND completed = 1 
      AND (
        strftime('%Y-%m-%d', due_date) = ? 
        OR (due_date IS NULL AND strftime('%Y-%m-%d', created_at) = ?)
      )
    `, [userId, todayStr, todayStr]);
    const completedToday = completedTodayResult.count;

    // Overdue tasks
    // Task is overdue if not completed AND due_date is in the past (before today, or before now)
    const nowStr = new Date().toISOString();
    const overdueResult = await dbQuery.get(`
      SELECT COUNT(*) as count 
      FROM tasks 
      WHERE user_id = ? 
      AND completed = 0 
      AND due_date IS NOT NULL 
      AND due_date < ?
    `, [userId, nowStr]);
    const overdueTasks = overdueResult.count;

    // Tasks by priority
    const priorityStats = await dbQuery.all(`
      SELECT priority, COUNT(*) as count 
      FROM tasks 
      WHERE user_id = ? AND completed = 0
      GROUP BY priority
    `, [userId]);

    // Tasks by category
    const categoryStats = await dbQuery.all(`
      SELECT c.name, c.color, COUNT(t.id) as count 
      FROM categories c
      LEFT JOIN tasks t ON t.category_id = c.id AND t.completed = 0
      WHERE c.user_id = ?
      GROUP BY c.id
    `, [userId]);

    res.json({
      totalTasks,
      completedTasks,
      completedToday,
      overdueTasks,
      priorityStats: {
        low: priorityStats.find(p => p.priority === 'low')?.count || 0,
        medium: priorityStats.find(p => p.priority === 'medium')?.count || 0,
        high: priorityStats.find(p => p.priority === 'high')?.count || 0
      },
      categoryStats
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
