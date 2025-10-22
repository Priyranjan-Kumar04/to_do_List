const express = require('express');
const router = express.Router();
const { register, login, getProfile, updateProfile } = require('../controllers/authController');
const { validateRegister, validateLogin } = require('../middleware/validation');
const auth = require('../middleware/auth');

// @route   POST /api/auth/register
router.post('/register', validateRegister, register);

// @route   POST /api/auth/login
router.post('/login', validateLogin, login);

// @route   GET /api/auth/profile
router.get('/profile', auth, getProfile);

// @route   PUT /api/auth/profile
router.put('/profile', auth, updateProfile);

module.exports = router;
