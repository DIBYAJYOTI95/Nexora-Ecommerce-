const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  addAddress,
  logoutUser
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const {
  registerSchema,
  loginSchema,
  profileSchema,
  addressSchema
} = require('../validation/schemas');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login or registration attempts. Please try again later.' }
});

router.post('/register', authLimiter, validate(registerSchema), registerUser);
router.post('/login', authLimiter, validate(loginSchema), loginUser);
router.post('/logout', protect, logoutUser);
router.get('/me', protect, getProfile);
router.put('/profile', protect, validate(profileSchema), updateProfile);
router.post('/addresses', protect, validate(addressSchema), addAddress);

module.exports = router;
