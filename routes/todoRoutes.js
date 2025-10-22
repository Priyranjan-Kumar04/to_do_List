const express = require('express');
const router = express.Router();
const {
  getTodos,
  getTodo,
  createTodo,
  updateTodo,
  markAsRead,
  toggleComplete,
  deleteTodo,
  getTodoStats
} = require('../controllers/todoController');
const { validateTodo } = require('../middleware/validation');
const auth = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(auth);

// @route   GET /api/todos/stats
router.get('/stats', getTodoStats);

// @route   GET /api/todos
router.get('/', getTodos);

// @route   POST /api/todos
router.post('/', validateTodo, createTodo);

// @route   GET /api/todos/:id
router.get('/:id', getTodo);

// @route   PUT /api/todos/:id
router.put('/:id', validateTodo, updateTodo);

// @route   PUT /api/todos/:id/read
router.put('/:id/read', markAsRead);

// @route   PUT /api/todos/:id/toggle
router.put('/:id/toggle', toggleComplete);

// @route   DELETE /api/todos/:id
router.delete('/:id', deleteTodo);

module.exports = router;
