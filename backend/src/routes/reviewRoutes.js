const express = require('express');
const router = express.Router();
const {
  getProductReviews,
  createReview,
  deleteReview
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { reviewCreateSchema } = require('../validation/schemas');

router.get('/product/:productId', getProductReviews);
router.post('/', protect, validate(reviewCreateSchema), createReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;
