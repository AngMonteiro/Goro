import { Router } from 'express';
import { register, login } from '../controllers/authController.js';
import { getTasks, createTask, updateTask, deleteTask, getDashboardStats } from '../controllers/taskController.js';
import { getCategories, createCategory, deleteCategory } from '../controllers/categoryController.js';
import { getTags, createTag, deleteTag } from '../controllers/tagController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

// Public routes
router.post('/auth/register', register);
router.post('/auth/login', login);

// Protected routes (require JWT verification)
router.use(authenticateToken);

// Tasks API
router.get('/tasks', getTasks);
router.post('/tasks', createTask);
router.put('/tasks/:id', updateTask);
router.delete('/tasks/:id', deleteTask);
router.get('/tasks/dashboard', getDashboardStats);

// Categories API
router.get('/categories', getCategories);
router.post('/categories', createCategory);
router.delete('/categories/:id', deleteCategory);

// Tags API
router.get('/tags', getTags);
router.post('/tags', createTag);
router.delete('/tags/:id', deleteTag);

export default router;
